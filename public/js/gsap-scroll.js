/**
 * GOLDEN TOWN — GSAP ScrollTrigger Animations
 * Scroll-driven animation + Parallax + Scroll Scrubbing + Sticky sections
 */

(function () {
  // Wait for GSAP + ScrollTrigger to load
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('[GT Scroll] GSAP or ScrollTrigger not loaded.');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // ─────────────────────────────────────────────────────────────
  // 0. SMOOTH SCROLL (native CSS only, no JS needed but set defaults)
  // ─────────────────────────────────────────────────────────────
  ScrollTrigger.defaults({
    toggleActions: 'play none none reverse',
  });

  // ─────────────────────────────────────────────────────────────
  // 1. HERO PARALLAX — background drifts slower than scroll
  // ─────────────────────────────────────────────────────────────
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    gsap.to(heroBg, {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: heroBg,
        start: 'top top',
        end: 'bottom top',
        scrub: true, // Scroll scrubbing — smooth 1:1 with scroll
      },
    });
  }

  // Particles parallax — float up faster than background
  const floatingParticles = document.querySelector('.floating-particles');
  if (floatingParticles) {
    gsap.to(floatingParticles, {
      yPercent: -20,
      ease: 'none',
      scrollTrigger: {
        trigger: floatingParticles,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5,
      },
    });
  }

  // Hero content text — drift up faster (depth illusion)
  const heroContent = document.querySelector('#hero-content');
  if (heroContent) {
    gsap.to(heroContent, {
      yPercent: 15,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: heroContent,
        start: 'top top',
        end: '60% top',
        scrub: 1,
      },
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 2. SCROLL-DRIVEN REVEAL — staggered entrance animations
  // ─────────────────────────────────────────────────────────────
  // Override the old IntersectionObserver reveals with GSAP for smoother results
  const revealItems = document.querySelectorAll('.reveal-item');

  revealItems.forEach((el, i) => {
    // Remove the class-based reveal to use GSAP instead
    gsap.set(el, { y: 50, opacity: 0 });

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => {
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          delay: (i % 3) * 0.1, // stagger siblings
        });
        el.classList.add('revealed');
      },
      onLeaveBack: () => {
        gsap.to(el, {
          y: 50,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
        });
        el.classList.remove('revealed');
      },
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 3. SECTION HEADERS — text split reveal with scrub
  // ─────────────────────────────────────────────────────────────
  const sectionHeadings = document.querySelectorAll('h2');
  sectionHeadings.forEach((h2) => {
    if (h2.closest('#hero-content')) return; // skip hero
    gsap.fromTo(
      h2,
      { x: -40, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: h2,
          start: 'top 85%',
          end: 'top 55%',
          scrub: 0.8,
        },
      }
    );
  });

  // ─────────────────────────────────────────────────────────────
  // 4. FEATURE CARDS — scale + fade scrubbed entrance
  // ─────────────────────────────────────────────────────────────
  const featureCards = document.querySelectorAll(
    '#about .grid > div, #rules .grid > div'
  );
  featureCards.forEach((card, i) => {
    gsap.fromTo(
      card,
      { scale: 0.92, opacity: 0, y: 30 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          end: 'top 60%',
          scrub: 0.6,
        },
      }
    );
  });

  // ─────────────────────────────────────────────────────────────
  // 5. STATS ROW — counter reveal with bounce (metrics section)
  // ─────────────────────────────────────────────────────────────
  const statsRow = document.querySelectorAll('.holo-card .counter');
  statsRow.forEach((stat, i) => {
    gsap.fromTo(
      stat,
      { y: 20, opacity: 0, scale: 0.8 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        ease: 'back.out(1.7)',
        duration: 0.6,
        scrollTrigger: {
          trigger: stat,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        delay: i * 0.12,
      }
    );
  });

  // ─────────────────────────────────────────────────────────────
  // 6. PARALLAX MULTI-LAYER — cards shift at different rates
  // ─────────────────────────────────────────────────────────────
  // Small cards shift slightly on scroll for depth
  document.querySelectorAll('.holo-card').forEach((card, i) => {
    const yShift = (i % 2 === 0) ? -8 : 8;
    gsap.to(card, {
      y: yShift,
      ease: 'none',
      scrollTrigger: {
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5,
      },
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 7. STICKY SECTION — "About" stays pinned while cards scroll in
  // ─────────────────────────────────────────────────────────────
  const aboutSection = document.querySelector('#about');
  if (aboutSection) {
    const aboutHeader = aboutSection.querySelector('.flex.flex-col.md\\:flex-row');
    if (aboutHeader) {
      // Pin the header text while the cards scroll by
      ScrollTrigger.create({
        trigger: aboutSection,
        start: 'top 15%',
        end: 'bottom 80%',
        pin: aboutHeader,
        pinSpacing: false,
        anticipatePin: 1,
      });
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 8. RULES SECTION — left content slides in while right animates
  // ─────────────────────────────────────────────────────────────
  const rulesSection = document.querySelector('#rules');
  if (rulesSection) {
    const rulesLeft = rulesSection.querySelector('.md\\:col-span-7');
    const rulesRight = rulesSection.querySelector('.md\\:col-span-5');

    const rulesTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: rulesSection,
        start: 'top 70%',
        end: 'top 20%',
        scrub: 1.2,
      },
    });

    if (rulesLeft) rulesTimeline.fromTo(rulesLeft, { x: -60, opacity: 0 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0);
    if (rulesRight) rulesTimeline.fromTo(rulesRight, { x: 60, opacity: 0, scale: 0.95 }, { x: 0, opacity: 1, scale: 1, ease: 'power2.out' }, 0.15);

    // Rule items stagger in
    const ruleItems = rulesSection.querySelectorAll('.space-y-4 > div');
    ruleItems.forEach((item, i) => {
      gsap.fromTo(
        item,
        { x: 30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
            end: 'top 65%',
            scrub: 0.8,
          },
          delay: i * 0.05,
        }
      );
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 9. JOIN SECTION — steps animate in one by one with scrub
  // ─────────────────────────────────────────────────────────────
  const joinSection = document.querySelector('#join');
  if (joinSection) {
    const steps = joinSection.querySelectorAll('.relative.pl-12 > .relative');
    steps.forEach((step, i) => {
      gsap.fromTo(
        step,
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: step,
            start: 'top 85%',
            end: 'top 65%',
            scrub: 0.8,
          },
        }
      );
    });

    // IP & status cards slide from right
    const rightCards = joinSection.querySelectorAll('.md\\:col-span-5 > div');
    rightCards.forEach((card, i) => {
      gsap.fromTo(
        card,
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            end: 'top 65%',
            scrub: 0.8,
          },
          delay: i * 0.1,
        }
      );
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 10. GEMS SECTION — scale up from 0.85 with sparkle
  // ─────────────────────────────────────────────────────────────
  const gemsImg = document.querySelector('.gems-section img');
  if (gemsImg) {
    gsap.fromTo(
      gemsImg,
      { scale: 0.85, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gemsImg,
          start: 'top 85%',
          end: 'top 50%',
          scrub: 1,
        },
      }
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 11. HEADER PARALLAX — shrink nav on scroll
  // ─────────────────────────────────────────────────────────────
  const header = document.querySelector('header');
  if (header) {
    ScrollTrigger.create({
      start: 'top -80',
      onEnter: () => header.classList.add('header-scrolled'),
      onLeaveBack: () => header.classList.remove('header-scrolled'),
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 12. FOOTER — slides up from below
  // ─────────────────────────────────────────────────────────────
  const footer = document.querySelector('footer');
  if (footer) {
    gsap.fromTo(
      footer,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 95%',
          end: 'top 70%',
          scrub: 0.6,
        },
      }
    );
  }

  console.log('[GT] GSAP ScrollTrigger animations initialized ✨');
})();
