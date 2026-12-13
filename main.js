const toggle = document.querySelector('#menuToggle');
const nav = document.querySelector('#mainNav');

if (toggle && nav) {
    const header = nav.closest('header');
    const mobile = window.matchMedia('(max-width: 700px)');
    const setMenu = (open) => {
        nav.inert = mobile.matches && !open;
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    setMenu(false);
    toggle.classList.add('ready');
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    mobile.addEventListener('change', () => setMenu(false));

    document.addEventListener('click', (event) => {
        if (nav.classList.contains('open') && !toggle.contains(event.target)) setMenu(false);
    });

    document.addEventListener('focusin', (event) => {
        if (nav.classList.contains('open') && !nav.contains(event.target) && event.target !== toggle) {
            setMenu(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
            setMenu(false);
            toggle.focus();
        }
    });

    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link => document.querySelector(link.hash));
    let currentLink;

    function updateNavigation() {
        header?.classList.toggle('scrolled', window.scrollY > 8);
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const current = sections.findIndex(section => {
            if (!section) return false;
            const { top, bottom } = section.getBoundingClientRect();
            return top <= 110 && bottom > 110;
        });

        const nextLink = atEnd ? links.find(link => link.hash === '#contact') : links[current];
        if (nextLink === currentLink) return;

        currentLink?.removeAttribute('aria-current');
        nextLink?.setAttribute('aria-current', 'location');
        currentLink = nextLink;
    }

    window.addEventListener('scroll', updateNavigation, { passive: true });
    window.addEventListener('resize', updateNavigation);
    window.addEventListener('load', updateNavigation);
    updateNavigation();
}

const filters = document.querySelector('.timeline-filters');
const items = document.querySelectorAll('.timeline-item');

if (filters && items.length) {
    filters.hidden = false;
    const buttons = filters.querySelectorAll('[data-filter]');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.getAttribute('aria-pressed') === 'true') return;
            const filter = button.dataset.filter;
            buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
            items.forEach(item => {
                const matches = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('filtered-in', matches);
                item.hidden = !matches;
            });
        });
    });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Start effects only on entry so content stays readable without the observer.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
        }
    });

    const targets = [
        '.about-section', '.projects-section h2', '.project-card', '.journey-section .section-heading',
        '.timeline-item', '.skills-section .section-title-row', '.skill-group', '.extras-card', '.contact-inner'
    ];
    document.querySelectorAll(targets.join(', ')).forEach(element => observer.observe(element));
}
