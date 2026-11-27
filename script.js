document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;

    // ---- Theme toggle ----
    const toggle = document.getElementById('themeToggle');
    toggle?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    });

    // ---- Year ----
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();

    // ---- Cursor spotlight (desktop only) ----
    const spot = document.querySelector('.spotlight');
    if (spot && matchMedia('(hover: hover)').matches) {
        let raf = 0;
        addEventListener('pointermove', e => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                spot.style.setProperty('--mx', e.clientX + 'px');
                spot.style.setProperty('--my', e.clientY + 'px');
            });
        }, { passive: true });
    }

    // ---- Active nav link ----
    const links = [...document.querySelectorAll('.side-nav a')];
    const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    const setActive = id => links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));

    const markActive = () => {
        const probe = innerHeight * 0.35;
        let current = sections[0]?.id;
        for (const s of sections) {
            if (s.getBoundingClientRect().top <= probe) current = s.id;
        }
        // bottom of page → last section
        if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1]?.id;
        setActive(current);
    };
    addEventListener('scroll', markActive, { passive: true });
    markActive();

    // ---- Reveal on scroll ----
    const targets = document.querySelectorAll('.sec-title, .prose, .now, .item, .card, .pub, .edu-item, .split, .hobby-intro, .hobby, .foot');
    targets.forEach(t => t.classList.add('reveal'));
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('vis');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(t => obs.observe(t));
});
