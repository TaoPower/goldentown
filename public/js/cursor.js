document.addEventListener('DOMContentLoaded', () => {
    // Check coarse pointer / touch device
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) {
        return;
    }

    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';

    const ring = document.createElement('div');
    ring.className = 'custom-cursor-ring';

    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    function renderCursorRing() {
        // Smooth lerp for ring
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;

        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
        requestAnimationFrame(renderCursorRing);
    }

    renderCursorRing();

    // Hover detection for interactive items
    const hoverTargets = 'a, button, .holo-card, .holo-button, .accordion-header, [data-copy-ip]';

    document.addEventListener('mouseover', (e) => {
        if (e.target.closest(hoverTargets)) {
            document.body.classList.add('cursor-hover');
        }
    });

    document.addEventListener('mouseout', (e) => {
        if (e.target.closest(hoverTargets)) {
            document.body.classList.remove('cursor-hover');
        }
    });
});
