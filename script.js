

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // Initialize all modules
    Preloader.init();
    ParticleSystem.init();
    CustomCursor.init();
    Navigation.init();
    ThemeToggle.init();
    MagneticButtons.init();
    HeroAnimations.init();
    ScrollReveal.init();
    SkillsAnimations.init();
    ProjectCards.init();
    VisionSection.init();
    ContactForm.init();
    SmoothScroll.init();
    CounterAnimation.init();
    TextEffects.init();
});

/* PRELOADER */
const Preloader = {
    init() {
        const preloader = document.getElementById('preloader');
        const circle = document.querySelector('.preloader-circle');
        const progress = document.querySelector('.preloader-progress');
        const percent = document.querySelector('.preloader-percent');

        if (!preloader) return;

        document.body.classList.add('loading');

        let value = 0;
        const duration = 2500;
        const startTime = Date.now();
        const circumference = 2 * Math.PI * 45;

        if (circle) {
            circle.style.strokeDasharray = circumference;
            circle.style.strokeDashoffset = circumference;
        }

        const updateProgress = () => {
            const elapsed = Date.now() - startTime;
            value = Math.min((elapsed / duration) * 100, 100);

            if (percent) percent.textContent = `${Math.round(value)}%`;
            if (progress) progress.style.width = `${value}%`;
            if (circle) {
                const offset = circumference - (value / 100) * circumference;
                circle.style.strokeDashoffset = offset;
            }

            if (value < 100) {
                requestAnimationFrame(updateProgress);
            } else {
                this.complete(preloader);
            }
        };

        requestAnimationFrame(updateProgress);
    },

    complete(preloader) {
        setTimeout(() => {
            preloader.classList.add('loaded');
            document.body.classList.remove('loading');

            setTimeout(() => {
                HeroAnimations.play();
                // Trigger particle reveal animation
                if (typeof ParticleSystem !== 'undefined') {
                    ParticleSystem.reveal();
                }
            }, 400);

            setTimeout(() => {
                preloader.remove();
            }, 1000);
        }, 300);
    }
};



/* 
   PARTICLE SYSTEM - 2D Canvas
    */
const ParticleSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    mouse: { x: null, y: null, radius: 150 },
    animationId: null,
    isVisible: true,
    opacity: 0,
    currentTheme: 'dark',


    colors: {
        dark: {
            primary: 'rgba(0, 212, 255, ',
            secondary: 'rgba(168, 85, 247, ',
            tertiary: 'rgba(16, 185, 129, ',
            line: 'rgba(0, 212, 255, '
        },
        light: {
            primary: 'rgba(0, 153, 204, ',
            secondary: 'rgba(124, 58, 237, ',
            tertiary: 'rgba(5, 150, 105, ',
            line: 'rgba(0, 120, 180, '
        }
    },

    init() {
        this.canvas = document.getElementById('particles-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.resize();
        this.createParticles();
        this.setupEvents();
        this.animate();
    },

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    createParticles() {
        this.particles = [];
        const density = window.innerWidth < 768 ? 12000 : 8000;
        const count = Math.floor((this.canvas.width * this.canvas.height) / density);
        const particleCount = Math.min(Math.max(count, 40), 120);

        for (let i = 0; i < particleCount; i++) {
            const colorRand = Math.random();
            let colorKey = 'primary';
            if (colorRand > 0.85) colorKey = 'tertiary';
            else if (colorRand > 0.65) colorKey = 'secondary';

            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                baseX: 0,
                baseY: 0,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2.5 + 1,
                colorKey: colorKey,
                alpha: Math.random() * 0.5 + 0.3,
                phase: Math.random() * Math.PI * 2,
                speed: Math.random() * 0.02 + 0.01
            });
        }

        this.particles.forEach(p => {
            p.baseX = p.x;
            p.baseY = p.y;
        });
    },

    setupEvents() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles();
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        document.addEventListener('visibilitychange', () => {
            this.isVisible = !document.hidden;
            if (this.isVisible && !this.animationId) {
                this.animate();
            }
        });
    },

    updateParticles() {
        const time = Date.now() * 0.001;

        this.particles.forEach(p => {
            // Organic floating motion
            p.x += p.vx + Math.sin(time * p.speed + p.phase) * 0.3;
            p.y += p.vy + Math.cos(time * p.speed + p.phase) * 0.2;

            // Mouse interaction - gentle repulsion
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.mouse.radius) {
                    const force = (this.mouse.radius - dist) / this.mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    p.x += Math.cos(angle) * force * 2;
                    p.y += Math.sin(angle) * force * 2;
                }
            }

            // Wrap around edges
            if (p.x < -50) p.x = this.canvas.width + 50;
            if (p.x > this.canvas.width + 50) p.x = -50;
            if (p.y < -50) p.y = this.canvas.height + 50;
            if (p.y > this.canvas.height + 50) p.y = -50;
        });
    },

    drawConnections() {
        const maxDist = 120;
        const colors = this.colors[this.currentTheme];

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    const lineAlpha = (1 - dist / maxDist) * 0.15 * this.opacity;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = colors.line + lineAlpha + ')';
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    },

    drawParticles() {
        const colors = this.colors[this.currentTheme];

        this.particles.forEach(p => {
            const alpha = p.alpha * this.opacity;
            const color = colors[p.colorKey] + alpha + ')';

            // Glow effect
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
            this.ctx.fillStyle = colors[p.colorKey] + (alpha * 0.1) + ')';
            this.ctx.fill();

            // Core particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = color;
            this.ctx.fill();
        });
    },

    animate() {
        if (!this.isVisible) {
            this.animationId = null;
            return;
        }

        this.animationId = requestAnimationFrame(() => this.animate());

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.updateParticles();
        this.drawConnections();
        this.drawParticles();
    },

    reveal() {
        gsap.to(this, {
            opacity: 1,
            duration: 2,
            ease: 'power2.out'
        });
    },

    updateTheme(theme) {
        this.currentTheme = theme;
    }
};

/* custom cursor */
const CustomCursor = {
    init() {
        if (window.matchMedia('(pointer: fine)').matches === false) return;

        this.dot = document.querySelector('.cursor-dot');
        this.ring = document.querySelector('.cursor-ring');

        if (!this.dot || !this.ring) return;

        this.posX = 0;
        this.posY = 0;
        this.mouseX = 0;
        this.mouseY = 0;

        this.render();

        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // Hover effects
        const hoverElements = document.querySelectorAll('a, button, input, textarea, [data-magnetic]');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });

        // Click effects
        document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
        document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));
    },

    render() {
        this.posX += (this.mouseX - this.posX) * 0.15;
        this.posY += (this.mouseY - this.posY) * 0.15;

        this.dot.style.left = `${this.mouseX}px`;
        this.dot.style.top = `${this.mouseY}px`;

        this.ring.style.left = `${this.posX}px`;
        this.ring.style.top = `${this.posY}px`;

        requestAnimationFrame(() => this.render());
    }
};

/* NAVIGATION */
const Navigation = {
    init() {
        this.header = document.getElementById('header');
        this.toggle = document.getElementById('nav-toggle');
        this.mobileMenu = document.getElementById('mobile-menu');
        this.mobileLinks = document.querySelectorAll('.mobile-link');
        this.navLinks = document.querySelectorAll('.nav-link');

        if (!this.header) return;

        // Scroll effect
        this.handleScroll();
        window.addEventListener('scroll', () => this.handleScroll());

        // Mobile menu
        if (this.toggle) {
            this.toggle.addEventListener('click', () => this.toggleMenu());
        }

        // Close on link click
        this.mobileLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });

        // Active link
        this.updateActiveLink();
        window.addEventListener('scroll', () => this.updateActiveLink());
    },

    handleScroll() {
        if (window.scrollY > 50) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }
    },

    toggleMenu() {
        this.toggle.classList.toggle('active');
        this.mobileMenu.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    },

    closeMenu() {
        this.toggle.classList.remove('active');
        this.mobileMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
    },

    updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollY = window.scrollY;

        sections.forEach(section => {
            const top = section.offsetTop - 200;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollY >= top && scrollY < top + height) {
                this.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
};

/* ============================================
   THEME TOGGLE
   ============================================ */
const ThemeToggle = {
    init() {
        const themeToggleBtn = document.getElementById('theme-toggle');
        if (!themeToggleBtn) return;

        // Detect system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        const savedTheme = localStorage.getItem('theme-preference');

        // Set initial theme
        let initialTheme = savedTheme;
        if (!initialTheme) {
            initialTheme = prefersDark.matches ? 'dark' : 'light';
        }

        this.setTheme(initialTheme);

        // Listen for toggle button clicks
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            this.setTheme(newTheme);
            localStorage.setItem('theme-preference', newTheme);
        });

        // Listen for system theme changes
        prefersDark.addEventListener('change', (e) => {
            if (!localStorage.getItem('theme-preference')) {
                const newTheme = e.matches ? 'dark' : 'light';
                this.setTheme(newTheme);
            }
        });
    },

    setTheme(theme) {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        // Update particle colors
        if (typeof ParticleSystem !== 'undefined' && ParticleSystem.updateTheme) {
            ParticleSystem.updateTheme(theme);
        }
    }
};

/* ============================================
   MAGNETIC BUTTONS
   ============================================ */
const MagneticButtons = {
    init() {
        const elements = document.querySelectorAll('[data-magnetic]');

        elements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                gsap.to(el, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'elastic.out(1, 0.5)'
                });
            });
        });
    }
};

/* ============================================
   HERO ANIMATIONS
   ============================================ */
const HeroAnimations = {
    init() {
        this.timeline = gsap.timeline({ paused: true });
        this.createAnimation();
    },

    createAnimation() {
        const status = document.querySelector('.hero-status');
        const location = document.querySelector('.hero-location');
        const titleWords = document.querySelectorAll('.title-word');
        const role = document.querySelector('.hero-role');
        const tagline = document.querySelector('.hero-tagline');
        const cta = document.querySelector('.hero-cta');
        const scroll = document.querySelector('.hero-scroll');
        const stats = document.querySelectorAll('.stat');
        const floats = document.querySelectorAll('.float-element');

        this.timeline
            .to(status, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out'
            })
            .to(location, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out'
            }, '-=0.6')
            .to(titleWords, {
                opacity: 1,
                y: 0,
                duration: 1,
                stagger: 0.1,
                ease: 'power3.out'
            }, '-=0.4')
            .to(role, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out'
            }, '-=0.5')
            .to(tagline, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out'
            }, '-=0.4')
            .to(cta, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out'
            }, '-=0.4')
            .to(scroll, {
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out'
            }, '-=0.4')
            .to(stats, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power3.out'
            }, '-=0.6')
            .to(floats, {
                opacity: 0.15,
                duration: 1,
                stagger: 0.2,
                ease: 'power2.out'
            }, '-=0.8');
    },

    play() {
        this.timeline.play();
    }
};

/* ============================================
   SCROLL REVEAL ANIMATIONS
   ============================================ */
const ScrollReveal = {
    init() {
        // Section labels
        gsap.utils.toArray('.section-label').forEach(el => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Section titles
        gsap.utils.toArray('.section-title').forEach(el => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Section subtitles
        gsap.utils.toArray('.section-subtitle').forEach(el => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // About section
        this.animateAbout();

        // Skills categories
        this.animateSkills();

        // Project cards
        this.animateProjects();

        // Vision section
        this.animateVision();

        // Contact section
        this.animateContact();
    },

    animateAbout() {
        // Text highlight
        gsap.utils.toArray('.text-highlight, .text-body').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Highlights
        gsap.utils.toArray('.highlight').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.about-highlights',
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Badges
        gsap.utils.toArray('.badge').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                delay: 0.3 + i * 0.15,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.about-visual',
                    start: 'top 70%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    },

    animateSkills() {
        gsap.utils.toArray('.skill-category').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.skills-wrapper',
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    },

    animateProjects() {
        gsap.utils.toArray('.project-card').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.projects-grid',
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Projects CTA
        const projectsCta = document.querySelector('.projects-cta');
        if (projectsCta) {
            gsap.to(projectsCta, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: projectsCta,
                    start: 'top 90%',
                    toggleActions: 'play none none reverse'
                }
            });
        }
    },

    animateVision() {
        const visionLabel = document.querySelector('.vision-label');
        const visionTitle = document.querySelector('.vision-title');
        const textQuote = document.querySelector('.text-quote');
        const visionTextBody = document.querySelector('.vision-text .text-body');
        const valueItems = document.querySelectorAll('.value-item');

        if (visionLabel) {
            gsap.to(visionLabel, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: visionLabel,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        }

        if (visionTitle) {
            gsap.to(visionTitle, {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: visionTitle,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        }

        if (textQuote) {
            gsap.to(textQuote, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: textQuote,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        }

        if (visionTextBody) {
            gsap.to(visionTextBody, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: visionTextBody,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        }

        valueItems.forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.vision-values',
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    },

    animateContact() {
        // Info cards
        gsap.utils.toArray('.info-card').forEach((el, i) => {
            gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.contact-info',
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Form
        const formWrapper = document.querySelector('.contact-form-wrapper');
        if (formWrapper) {
            gsap.to(formWrapper, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: formWrapper,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
        }
    }
};

/* ============================================
   SKILLS ANIMATIONS
   ============================================ */
const SkillsAnimations = {
    init() {
        // Animate skill tags on hover
        const tags = document.querySelectorAll('.skill-tag');

        tags.forEach(tag => {
            tag.addEventListener('mouseenter', () => {
                gsap.to(tag, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });

            tag.addEventListener('mouseleave', () => {
                gsap.to(tag, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });
    }
};

/* ============================================
   PROJECT CARDS
   ============================================ */
const ProjectCards = {
    init() {
        const cards = document.querySelectorAll('.project-card');

        cards.forEach(card => {
            this.addTiltEffect(card);
            this.addHoverEffects(card);
        });
    },

    addTiltEffect(el) {
        const maxRotation = 5;
        const maxTranslation = 8;

        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -maxRotation;
            const rotateY = ((x - centerX) / centerX) * maxRotation;

            const translateX = ((x - centerX) / centerX) * maxTranslation;
            const translateY = ((y - centerY) / centerY) * maxTranslation;

            gsap.to(el, {
                rotateX: rotateX,
                rotateY: rotateY,
                x: translateX,
                y: translateY,
                transformPerspective: 1000,
                ease: 'power2.out',
                duration: 0.4
            });
        });

        el.addEventListener('mouseleave', () => {
            gsap.to(el, {
                rotateX: 0,
                rotateY: 0,
                x: 0,
                y: 0,
                ease: 'power2.out',
                duration: 0.6
            });
        });
    },

    addHoverEffects(card) {
        const image = card.querySelector('.project-image');

        if (image) {
            card.addEventListener('mouseenter', () => {
                gsap.to(image, {
                    scale: 1.05,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(image, {
                    scale: 1,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            });
        }
    }
};

/* ============================================
   VISION SECTION
   ============================================ */
const VisionSection = {
    init() {
        // Parallax on values
        const values = document.querySelectorAll('.value-item');

        values.forEach((value, i) => {
            gsap.to(value, {
                y: (i % 2 === 0) ? -20 : 20,
                scrollTrigger: {
                    trigger: '.vision-values',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });
    }
};

/* ============================================
   CONTACT FORM
   ============================================ */
const ContactForm = {
    init() {
        this.form = document.getElementById('contact-form');
        if (!this.form) return;

        this.submitBtn = this.form.querySelector('.btn-submit');
        this.inputs = this.form.querySelectorAll('.form-input');

        // Focus animations
        this.inputs.forEach(input => {
            input.addEventListener('focus', () => this.onFocus(input));
            input.addEventListener('blur', () => this.onBlur(input));
        });

        // Form submission
        this.form.addEventListener('submit', (e) => this.onSubmit(e));
    },

    onFocus(input) {
        const group = input.closest('.form-group');
        gsap.to(group, {
            scale: 1.02,
            duration: 0.3,
            ease: 'power2.out'
        });
    },

    onBlur(input) {
        const group = input.closest('.form-group');
        gsap.to(group, {
            scale: 1,
            duration: 0.3,
            ease: 'power2.out'
        });
    },

    onSubmit(e) {
        e.preventDefault();

        this.submitBtn.classList.add('loading');

        // Simulate submission
        setTimeout(() => {
            this.submitBtn.classList.remove('loading');
            this.submitBtn.classList.add('success');

            const btnText = this.submitBtn.querySelector('.btn-text');
            if (btnText) btnText.textContent = 'Sent!';

            this.createSuccessEffect();

            setTimeout(() => {
                this.submitBtn.classList.remove('success');
                if (btnText) btnText.textContent = 'Send Message';
                this.form.reset();
            }, 3000);
        }, 1500);
    },

    createSuccessEffect() {
        const rect = this.submitBtn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 8px;
                height: 8px;
                background: #10b981;
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                left: ${centerX}px;
                top: ${centerY}px;
            `;
            document.body.appendChild(particle);

            const angle = (i / 12) * Math.PI * 2;
            const distance = 80 + Math.random() * 40;

            gsap.to(particle, {
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance,
                opacity: 0,
                scale: 0,
                duration: 0.8,
                ease: 'power2.out',
                onComplete: () => particle.remove()
            });
        }
    }
};

/* ============================================
   SMOOTH SCROLL
   ============================================ */
const SmoothScroll = {
    init() {
        const links = document.querySelectorAll('a[href^="#"]');

        links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href === '#') return;

                e.preventDefault();
                const target = document.querySelector(href);

                if (target) {
                    const offsetTop = target.offsetTop - 80;

                    gsap.to(window, {
                        scrollTo: {
                            y: offsetTop,
                            autoKill: false
                        },
                        duration: 1.2,
                        ease: 'power3.inOut'
                    });
                }
            });
        });
    }
};

/* ============================================
   COUNTER ANIMATION
   ============================================ */
const CounterAnimation = {
    init() {
        const counters = document.querySelectorAll('.stat-value');

        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);

            ScrollTrigger.create({
                trigger: counter,
                start: 'top 90%',
                onEnter: () => {
                    this.animateValue(counter, 0, target, 2000);
                },
                once: true
            });
        });
    },

    animateValue(element, start, end, duration) {
        const startTime = Date.now();

        const update = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (end - start) * easeOutQuart);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        update();
    }
};

/* ============================================
   TEXT EFFECTS
   ============================================ */
const TextEffects = {
    init() {
        // Glitch effect on hover for gradient text
        const gradientTexts = document.querySelectorAll('.gradient-text');

        gradientTexts.forEach(text => {
            text.addEventListener('mouseenter', () => {
                text.style.animation = 'glitch 0.3s ease';
            });

            text.addEventListener('animationend', () => {
                text.style.animation = '';
            });
        });

        // Add glitch keyframes
        if (!document.querySelector('#glitch-styles')) {
            const style = document.createElement('style');
            style.id = 'glitch-styles';
            style.textContent = `
                @keyframes glitch {
                    0%, 100% { transform: translate(0); }
                    20% { transform: translate(-2px, 2px); }
                    40% { transform: translate(-2px, -2px); }
                    60% { transform: translate(2px, 2px); }
                    80% { transform: translate(2px, -2px); }
                }
            `;
            document.head.appendChild(style);
        }
    }
};

/* ============================================
   PARALLAX EFFECTS
   ============================================ */
const ParallaxEffects = {
    init() {
        // Hero gradients
        gsap.utils.toArray('.hero-gradient-1, .hero-gradient-2, .hero-gradient-3').forEach((el, i) => {
            gsap.to(el, {
                y: (i + 1) * -50,
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });

        // Float elements
        gsap.utils.toArray('.float-element').forEach((el, i) => {
            gsap.to(el, {
                y: (i % 2 === 0) ? -30 : 30,
                rotation: (i % 2 === 0) ? 10 : -10,
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });
    }
};

// Initialize parallax after page load
window.addEventListener('load', () => {
    ParallaxEffects.init();
});

/* ============================================
   PERFORMANCE OPTIMIZATION
   ============================================ */
const Performance = {
    init() {
        // Throttle scroll events
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
};

Performance.init();
