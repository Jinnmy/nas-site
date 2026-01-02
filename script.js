document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });



    // --- Interactive Canvas Background ---
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    // Resize handling
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Mouse tracking
    const mouse = { x: null, y: null, radius: 150 };
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2 + 1; // Varying small sizes
            this.baseColor = 'rgba(59, 130, 246,'; // Accent blue base
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.baseColor + ' 0.5)';
            ctx.fill();
        }

        update() {
            // Movement
            this.x += this.vx;
            this.y += this.vy;

            // Boundary check
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;

            // Mouse interaction
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius) {
                // Push particles away slightly or connect them
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                const directionX = forceDirectionX * force * 3; // Push strength
                const directionY = forceDirectionY * force * 3;

                this.x -= directionX;
                this.y -= directionY;
            }

            this.draw();
        }
    }

    function initParticles() {
        particles = [];
        const numberOfParticles = (width * height) / 15000; // Density
        for (let i = 0; i < numberOfParticles; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();


    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, width, height);

        particles.forEach(particle => {
            particle.update();
        });

        // Draw connections
        connect();
    }

    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let distance = ((particles[a].x - particles[b].x) * (particles[a].x - particles[b].x))
                    + ((particles[a].y - particles[b].y) * (particles[a].y - particles[b].y));

                if (distance < (width / 7) * (height / 7)) {
                    opacityValue = 1 - (distance / 20000);
                    if (opacityValue > 0) {
                        ctx.strokeStyle = 'rgba(59, 130, 246,' + opacityValue * 0.2 + ')'; // faint blue lines
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }
    }
    animate();

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    // --- Carousel Logic ---
    const featuresSection = document.querySelector('.features');
    const carouselContainer = document.querySelector('.carousel-container');
    const cards = document.querySelectorAll('.card');

    function updateCarousel() {
        // Calculate center for zoom based on current scroll
        const center = carouselContainer.scrollLeft + (window.innerWidth / 2);

        cards.forEach(card => {
            // We need the card's position relative to the track start + scrollLeft
            // Actually, offsetLeft is relative to the track (which is the offsetParent)
            const cardCenter = card.offsetLeft + (card.offsetWidth / 2);

            // Distance from visual center
            const distance = Math.abs(center - cardCenter);

            const maxDistance = window.innerWidth / 2;

            if (distance < maxDistance) {
                const normalizedParams = 1 - (distance / maxDistance);
                const scale = 0.8 + (0.3 * normalizedParams);

                card.style.transform = `scale(${scale})`;
                card.style.opacity = 0.5 + (0.5 * normalizedParams);

                if (distance < card.offsetWidth / 2) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            } else {
                card.style.transform = 'scale(0.8)';
                card.style.opacity = '0.5';
                card.classList.remove('active');
            }
        });
    }

    // Scroll Handler for sticky scroll
    window.addEventListener('scroll', () => {
        const sectionTop = featuresSection.offsetTop;
        const sectionHeight = featuresSection.offsetHeight;
        const windowHeight = window.innerHeight;
        const scrollY = window.scrollY;

        const header = document.querySelector('.section-header');
        const headerTitle = document.querySelector('.section-header h2');
        // Valid scroll range: from sectionTop to (sectionTop + sectionHeight - windowHeight)
        const startScroll = sectionTop;
        const endScroll = sectionTop + sectionHeight - windowHeight;
        const scrollRange = endScroll - startScroll;

        // Scaling Phase: From when the section enters viewport until it sticks
        // sticky: top: 5vh (approx 50px-ish depending on height), but visually let's say when the section touches top.
        // We want scale 3.0 at bottom of screen, scale 1.0 at top.

        const distToStick = startScroll - scrollY; // Positive when below stick point (scrolling down towards it)
        const viewHeight = window.innerHeight;

        if (distToStick > 0 && distToStick < viewHeight) {
            // Approaching the sticky point (in viewport)
            const progress = 1 - (distToStick / viewHeight); // 0 (just entered) to 1 (at stick point)
            // progress 0 -> scale 3
            // progress 1 -> scale 1
            const scale = 3 - (2 * progress);

            headerTitle.style.transform = `scale(${Math.max(1, scale)})`;
            headerTitle.style.opacity = Math.max(0, progress); // Fade in nicely

            carouselContainer.scrollLeft = 0;

        } else if (distToStick <= 0) {
            // We have reached or passed the stick point
            headerTitle.style.transform = `scale(1)`;
            headerTitle.style.opacity = 1;

            // Carousel Phase
            if (scrollY <= endScroll) {
                // Sticky phase
                const scrolled = scrollY - startScroll;
                const percentage = scrolled / scrollRange;

                const maxScrollLeft = carouselContainer.scrollWidth - carouselContainer.clientWidth;
                carouselContainer.scrollLeft = percentage * maxScrollLeft;
            } else {
                // Past sticky phase
                carouselContainer.scrollLeft = carouselContainer.scrollWidth - carouselContainer.clientWidth;
            }
        } else {
            // Above viewport (scrolling up past it), or just entered
            // If distToStick >= viewHeight (not yet in view)
            headerTitle.style.transform = `scale(3)`;
            headerTitle.style.opacity = 0;
            carouselContainer.scrollLeft = 0;
        }

        updateCarousel();
    });

    window.addEventListener('resize', updateCarousel);
    updateCarousel();

    // Intersection Observer for general fade-ins (excluding cards now)


    // Optional: Parallax effect for blobs
    window.addEventListener('mousemove', (e) => {
        const blobs = document.querySelectorAll('.blob');
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;

        blobs.forEach((blob, index) => {
            const speed = (index + 1) * 20;
            const xOffset = (window.innerWidth / 2 - e.clientX) / speed;
            const yOffset = (window.innerHeight / 2 - e.clientY) / speed;

            blob.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
        });
    });
});
