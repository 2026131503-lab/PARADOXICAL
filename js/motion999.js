/* PARADOXICAL | Interface motion effects. */

/* Non-blocking scroll entrance effects, including SPA navigation. */
let motionObserver999;
function setupMotion999() {
    motionObserver999?.disconnect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.motion-film video').forEach(video => {
            video.autoplay = false;
            video.pause();
        });
        return;
    }
    if (!('IntersectionObserver' in window))
        return;
    motionObserver999 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting)
                return;
            entry.target.classList.add('motion-enter');
            motionObserver999.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-motion-reveal], body[data-page="home"] .product').forEach(element => {
        motionObserver999.observe(element);
    });
}
