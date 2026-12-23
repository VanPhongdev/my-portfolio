const hasText = value => typeof value === 'string' && value.trim();

export function featuredProjects(projects) {
    const seen = new Set();
    for (const project of projects) {
        const { repo, title, type, description, featured, technologies } = project;
        if (typeof repo !== 'string' || !/^[\w-][\w.-]*$/.test(repo) || seen.has(repo.toLowerCase())) {
            throw new Error('Missing, invalid or duplicate repo: ' + repo);
        }
        seen.add(repo.toLowerCase());
        if (![title, type].every(hasText) || !Array.isArray(description) || !description.length ||
            !description.every(hasText) || (featured !== undefined && typeof featured !== 'boolean') ||
            (technologies && (!Array.isArray(technologies) || !technologies.every(hasText)))) {
            throw new Error('Invalid project fields for ' + repo);
        }
    }
    return projects.filter(project => project.featured !== false);
}

function escape(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function link(url, label, title) {
    if (!url || !/^https?:\/\//i.test(url)) return '';
    return `<a class="text-link" href="${escape(url)}" aria-label="${label} for ${escape(title)}"
        target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`;
}

export function renderCards(projects, generated) {
    const images = [];
    const html = featuredProjects(projects).map(project => {
        const { repo, title, type, description } = project;
        const data = generated[repo] ?? {};
        const image = data.image ?? project.fallback;
        if (image) images.push(image.src);
        const technologies = project.technologies ?? data.technologies ?? [];
        const paragraphs = description.map(text =>
            '<p>' + escape(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</p>');
        const source = data.source || 'https://github.com/VanPhongdev/' + repo;
        return `<article class="project-card">
            ${image ? `<img src="${escape(image.src)}" alt="${escape(project.imageAlt || title)}"
                width="${escape(image.width)}" height="${escape(image.height)}" loading="lazy" />` : ''}
            <div class="project-info">
                <span class="project-type">${escape(type)}</span>
                <h3>${escape(title)}</h3>
                ${paragraphs.join('\n')}
                <div class="tag-list">${technologies.map(tag => '<span>' + escape(tag) + '</span>').join('')}</div>
                <div class="project-links">
                    ${link(source, 'View source on GitHub', title)}
                    ${link(data.demo, 'Live demo', title)}
                    ${project.report ? link(data.report, 'View test report', title) : ''}
                    ${image ? link(project.imageCredits, 'Image credits', title) : ''}
                </div>
            </div>
        </article>`;
    }).join('\n');
    return { html, images };
}
