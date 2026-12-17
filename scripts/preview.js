import { renderCards } from './projects.js';

// Live Server preview. The public build already contains the complete HTML.
const [projects, generated] = await Promise.all(['projects', 'generated'].map(async name => {
    const response = await fetch('./data/' + name + '.json');
    return response.json();
}));
document.querySelector('#projects-preview').outerHTML = renderCards(projects, generated).html;
