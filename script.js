document.addEventListener('DOMContentLoaded', () => {

    // Smooth anchor scrolling with navbar offset
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                window.scrollTo({ top: target.offsetTop - 64, behavior: 'smooth' });
            }
        });
    });

    // Navbar shadow on scroll
    const nav = document.getElementById('topnav');
    const onScroll = () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active nav link tracking
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.topnav-link');

    const updateActive = () => {
        const y = window.scrollY + 120;
        sections.forEach(s => {
            const top = s.offsetTop;
            const bot = top + s.offsetHeight;
            const id = s.getAttribute('id');
            navLinks.forEach(link => {
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.toggle('active', y >= top && y < bot);
                }
            });
        });
    };
    window.addEventListener('scroll', updateActive, { passive: true });

    // Section reveal on scroll
    const reveal = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                reveal.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.section').forEach(s => reveal.observe(s));

    // Hero parallax fade
    const hero = document.querySelector('.hero-inner');
    if (hero) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (y < window.innerHeight) {
                hero.style.transform = 'translateY(' + y * 0.35 + 'px)';
                hero.style.opacity = 1 - y / window.innerHeight;
            }
        }, { passive: true });
    }

    // Scroll-to-top via hero click on name (nice touch)
    const heroName = document.querySelector('.hero-name');
    if (heroName) {
        heroName.style.cursor = 'pointer';
        heroName.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});

if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
