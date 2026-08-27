document.addEventListener('DOMContentLoaded', () => {
    // 1. IntersectionObserver Scroll Reveal
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-item').forEach(el => {
        revealObserver.observe(el);
    });

    // 2. 3D Card Tilt with Mouse Position & Light Source
    const cards = document.querySelectorAll('.holo-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -8; // Max tilt 8 deg
            const rotateY = ((x - centerX) / centerX) * 8;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
        });
    });

    // 3. Parallax Hero Effect using requestAnimationFrame
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    if (parallaxElements.length > 0) {
        let latestKnownScrollY = 0;
        let ticking = false;

        function onScroll() {
            latestKnownScrollY = window.scrollY;
            requestTick();
        }

        function requestTick() {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
            }
            ticking = true;
        }

        function updateParallax() {
            ticking = false;
            const currentScroll = latestKnownScrollY;

            parallaxElements.forEach(el => {
                const speed = parseFloat(el.getAttribute('data-parallax')) || 0.2;
                const yPos = -(currentScroll * speed);
                el.style.transform = `translate3d(0px, ${yPos}px, 0px)`;
            });
        }

        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // 4. Counter Animation for Metrics
    const counters = document.querySelectorAll('.counter[data-target]');
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const targetText = counter.getAttribute('data-target');
                const numericVal = parseFloat(targetText);

                if (!isNaN(numericVal)) {
                    let count = 0;
                    const speed = 200;
                    const inc = numericVal / speed;
                    const updateCount = () => {
                        count += inc;
                        if (count < numericVal) {
                            counter.innerText = Math.ceil(count);
                            setTimeout(updateCount, 15);
                        } else {
                            counter.innerText = targetText;
                        }
                    };
                    updateCount();
                } else {
                    counter.innerText = targetText;
                }
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });

    // 5. Typewriter Effect
    const typeWriters = document.querySelectorAll('.typewriter-text');
    
    // Intersection observer for typewriter to start only when visible
    const typeWriterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const text = el.getAttribute('data-text');
                el.innerText = '';
                let i = 0;
                const speed = parseInt(el.getAttribute('data-speed')) || 50;
                
                function typeWriter() {
                    if (i < text.length) {
                        el.innerHTML += text.charAt(i);
                        i++;
                        setTimeout(typeWriter, speed);
                    }
                }
                
                setTimeout(typeWriter, 300);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.1 });

    typeWriters.forEach(el => {
        // Store original text if not explicitly set in data-text
        if (!el.getAttribute('data-text')) {
            el.setAttribute('data-text', el.innerText.trim());
        }
        el.innerText = ''; // clear initial
        typeWriterObserver.observe(el);
    });

    // 6. Floating Particles
    const particleContainers = document.querySelectorAll('.floating-particles');
    
    particleContainers.forEach(container => {
        const particleCount = 30;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Randomize particle properties
            const size = Math.random() * 4 + 1; // 1px to 5px
            const left = Math.random() * 100; // 0% to 100%
            const duration = Math.random() * 10 + 10; // 10s to 20s
            const delay = Math.random() * 10; // 0s to 10s
            const opacity = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
            
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${left}%`;
            particle.style.bottom = `-10px`; // Start slightly below
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.setProperty('--particle-opacity', opacity);
            
            container.appendChild(particle);
        }
    });
});
