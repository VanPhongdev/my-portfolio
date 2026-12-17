import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { marked } from 'marked';
import sharp from 'sharp';
import { featuredProjects } from './projects.js';

const owner = 'VanPhongdev';
const cache = 'data/generated.json';
const images = 'assets/projects';
const projects = JSON.parse(readFileSync('data/projects.json', 'utf8'));
const previous = existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : {};
const generated = Object.create(null);
mkdirSync(images, { recursive: true });

// Prefer README badges. Only recognized technologies from topics fill the remaining slots.
const technologies = [
    'NestJS', 'Node.js', 'Express.js', 'FastAPI', 'TypeScript', 'Python', 'JavaScript',
    'MySQL', 'PostgreSQL', 'MongoDB', 'Prisma', 'Redis', 'FFmpeg', 'HLS', 'TF-IDF',
    'Multilingual E5', 'JWT', 'RBAC', 'React', 'Next.js', 'Socket.IO', 'Cloudinary',
    'Docker Compose', 'Docker', 'Tailwind CSS', 'Vue.js', 'Go', 'Java', 'Spring Boot',
    'C#', '.NET', 'SQLite', 'Kotlin', 'Flutter', 'Dart', 'RabbitMQ', 'GraphQL', 'Firebase'
];
const normalize = text => text.toLowerCase().replace(/[.\s_-]/g, '');
const aliases = new Map(technologies.map(name => [normalize(name), name]));
for (const name of ['Express.js', 'Node.js', 'Vue.js']) aliases.set(normalize(name.slice(0, -3)), name);
aliases.set('hlsjs', 'HLS');
aliases.set('multilinguale5small', 'Multilingual E5');
aliases.set('csharp', 'C#');
aliases.set('dotnet', '.NET');

function detectStack(badges, topics) {
    const selected = new Set();
    for (const group of [badges, topics]) {
        const names = group.map(label => aliases.get(normalize(label.replace(/[\s-]+v?\d[\d.]*.*$/i, ''))));
        for (const name of technologies) {
            if (names.includes(name) && !(name === 'Docker' && selected.has('Docker Compose'))) {
                selected.add(name);
            }
            if (selected.size === 8) break;
        }
    }
    return [...selected];
}

async function request(url, optional = false) {
    const headers = { 'User-Agent': 'VanPhongdev-portfolio-sync' };
    if (url.startsWith('https://api.github.com/') && process.env.GITHUB_TOKEN) {
        headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
    }
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
    if (optional && response.status === 404) return null;
    if (!response.ok) throw new Error('HTTP ' + response.status + ' from ' + new URL(url).hostname);
    return response;
}

function readImages(markdown, base) {
    const badges = [];
    const screenshots = [];
    const html = marked.parse(markdown).replace(/<!--[\s\S]*?-->/g, '');
    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
        const src = match[0].match(/\ssrc=["']([^"']+)["']/i)?.[1];
        if (!src) continue;
        const url = new URL(src.replaceAll('&amp;', '&'), base);
        if (url.protocol !== 'https:') continue;
        if (url.hostname.endsWith('.shields.io') || url.hostname === 'shields.io') {
            badges.push(match[0].match(/\salt=["']([^"']+)["']/i)?.[1] || '');
            badges.push(decodeURIComponent(url.pathname.replace(/^\/badge\//, '')).split('-')[0]);
            continue;
        }
        if (url.hostname === 'github.com' && url.pathname.includes('/blob/')) {
            url.hostname = 'raw.githubusercontent.com';
            url.pathname = url.pathname.replace('/blob/', '/');
        }
        const attachment = url.hostname === 'github.com' && url.pathname.startsWith('/user-attachments/assets/');
        const raw = ['raw.githubusercontent.com', 'user-images.githubusercontent.com'].includes(url.hostname);
        if (attachment || (raw && /\.(png|webp|jpe?g)$/i.test(url.pathname))) screenshots.push(url.href);
    }
    return { badges, screenshots };
}

async function screenshot(repo, urls, old) {
    for (const url of urls) {
        const response = await request(url);
        if (Number(response.headers.get('content-length')) > 15_000_000) throw new Error('Image too large');
        const input = Buffer.from(await response.arrayBuffer());
        const hash = createHash('sha256').update(input).digest('hex');
        const src = images + '/' + repo + '.webp';
        if (old?.hash === hash && old.src === src && existsSync(src)) return old;
        const image = sharp(input, { limitInputPixels: 32_000_000 });
        const meta = await image.metadata();
        if (!['png', 'jpeg', 'webp'].includes(meta.format) || meta.width < 480 || meta.height < 240) continue;
        const { data, info } = await image.rotate().resize({ width: 1600, withoutEnlargement: true })
            .webp({ quality: 90 }).toBuffer({ resolveWithObject: true });
        writeFileSync(src, data);
        return { src, width: info.width, height: info.height, hash };
    }
    return old ?? null;
}

async function sync(project, old) {
    const api = 'https://api.github.com/repos/' + owner + '/' + project.repo;
    const repo = await (await request(api)).json();
    if (repo.private || repo.owner.login !== owner) throw new Error('Expected a public repository owned by ' + owner);
    const response = await request(api + '/readme', true);
    const readme = response ? await response.json() : null;
    const markdown = readme ? Buffer.from(readme.content, 'base64').toString() : '';
    const base = readme?.download_url || 'https://raw.githubusercontent.com/' + repo.full_name + '/' + repo.default_branch + '/';
    const { badges, screenshots } = readImages(markdown, base);
    const report = project.report && await request(api + '/contents/' + project.report, true);
    const demo = /^https?:\/\//i.test(repo.homepage) ? new URL(repo.homepage).href : null;
    const data = {
        source: repo.html_url,
        demo,
        report: report ? (await report.json()).html_url : null,
        technologies: detectStack(badges, repo.topics),
        image: old?.image ?? null
    };
    try {
        data.image = await screenshot(project.repo, screenshots, old?.image);
    } catch (error) {
        console.warn('::warning::' + project.repo + ' image: ' + error.message);
    }
    return data;
}

for (const project of featuredProjects(projects)) {
    const repo = project.repo;
    try {
        generated[repo] = await sync(project, previous[repo]);
        console.log(repo, generated[repo].technologies.join(', '));
    } catch (error) {
        console.warn('::warning::' + repo + ': ' + error.message);
        if (previous[repo]) generated[repo] = previous[repo];
    }
}

// Keep the last snapshot while a project is hidden, even if it comes back offline.
for (const { repo, featured } of projects) {
    if (featured === false && previous[repo]) generated[repo] = previous[repo];
}
writeFileSync(cache, JSON.stringify(generated, null, 2) + '\n');
for (const [repo, data] of Object.entries(previous)) {
    const file = images + '/' + repo + '.webp';
    if (!generated[repo] && /^[\w-][\w.-]*$/.test(repo) && data.image?.src === file && existsSync(file)) {
        unlinkSync(file);
    }
}
