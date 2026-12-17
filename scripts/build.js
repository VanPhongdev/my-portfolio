import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderCards } from './projects.js';

const projects = JSON.parse(readFileSync('data/projects.json', 'utf8'));
const generated = JSON.parse(readFileSync('data/generated.json', 'utf8'));
const cards = renderCards(projects, generated);
const template = readFileSync('index.html', 'utf8');
const slot = /<!-- PROJECT CARDS -->[\s\S]*?<!-- END PROJECT CARDS -->/;
if (!slot.test(template)) throw new Error('Missing project markers in index.html');
const html = template.replace(slot, () => cards.html)
    .replace('<script type="module" src="scripts/preview.js"></script>', '');

// Only publish site assets. Local files such as cv.pdf stay outside the artifact.
for (const src of cards.images) {
    if (!/^(assets\/projects\/)?[\w.-]+\.(png|jpe?g|webp|svg)$/i.test(src)) {
        throw new Error('Invalid image path: ' + src);
    }
}
for (const file of ['main.js', 'style.css', 'avt.webp', 'favicon.svg', ...cards.images]) {
    mkdirSync(dirname('dist/' + file), { recursive: true });
    copyFileSync(file, 'dist/' + file);
}
writeFileSync('dist/index.html', html);
