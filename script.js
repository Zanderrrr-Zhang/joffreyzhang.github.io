document.addEventListener('DOMContentLoaded', () => {

    // Smooth anchor scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const t = document.querySelector(a.getAttribute('href'));
            if (t) window.scrollTo({ top: t.offsetTop - 56, behavior: 'smooth' });
        });
    });

    // Topbar scroll state
    const bar = document.getElementById('topbar');
    const onScroll = () => bar.classList.toggle('scrolled', scrollY > 80);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active nav link
    const secs = document.querySelectorAll('section[id]');
    const links = document.querySelectorAll('.topbar a');
    const markActive = () => {
        const y = scrollY + 140;
        secs.forEach(s => {
            const id = s.id;
            const hit = y >= s.offsetTop && y < s.offsetTop + s.offsetHeight;
            links.forEach(l => {
                if (l.getAttribute('href') === '#' + id) l.classList.toggle('active', hit);
            });
        });
    };
    addEventListener('scroll', markActive, { passive: true });

    // Section reveal
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('vis');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.sec').forEach(s => obs.observe(s));

    // Hero parallax fade
    const hi = document.querySelector('.hero-inner');
    if (hi) {
        addEventListener('scroll', () => {
            if (scrollY < innerHeight) {
                hi.style.transform = 'translateY(' + scrollY * 0.3 + 'px)';
                hi.style.opacity = 1 - scrollY / innerHeight;
            }
        }, { passive: true });
    }
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
