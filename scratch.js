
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
            
            particle.style.width = \\px\;
            particle.style.height = \\px\;
            particle.style.left = \\%\;
            particle.style.bottom = \-10px\; // Start slightly below
            particle.style.animationDuration = \\s\;
            particle.style.animationDelay = \\s\;
            particle.style.setProperty('--particle-opacity', opacity);
            
            container.appendChild(particle);
        }
    });

