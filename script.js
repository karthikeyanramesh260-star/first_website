/* ==========================================================================
   INTERACTIVE ENGINE - KARTHIKEYAN'S PORTFOLIO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Custom Cursor Tracking
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');
    
    let mouseX = 0, mouseY = 0; // Actual mouse position
    let outlineX = 0, outlineY = 0; // Outline delayed position

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Instant position for the inner dot
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Lag/Smooth effect for outline using lerp (linear interpolation)
    function animateCursor() {
        const xp = 0.15; // Smoothness factor (lower = smoother/slower)
        outlineX += (mouseX - outlineX) * xp;
        outlineY += (mouseY - outlineY) * xp;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states for cursor
    const interactiveElements = document.querySelectorAll('a, button, .hover-tilt, input, textarea, .theme-toggle');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
        });
    });

    window.addEventListener('mousedown', () => {
        document.body.classList.add('cursor-click');
    });
    window.addEventListener('mouseup', () => {
        document.body.classList.remove('cursor-click');
    });


    // 3. Canvas Particle Mesh System
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    let particleCount = 65;
    let connectionDistance = 110;
    let mouse = { x: null, y: null, radius: 150 };

    // Update canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Adjust particle count for mobile screens
        if (window.innerWidth < 768) {
            particleCount = 30;
            connectionDistance = 80;
        } else {
            particleCount = 65;
            connectionDistance = 110;
        }
        initParticles();
    }
    window.addEventListener('resize', resizeCanvas);

    // Particle Object Blueprint
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.45;
            this.vy = (Math.random() - 0.5) * 0.45;
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce on boundaries
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Mouse interaction (Repulsion effect)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < mouse.radius) {
                    let force = (mouse.radius - dist) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    
                    // Push particles away smoothly
                    this.x += Math.cos(angle) * force * 1.5;
                    this.y += Math.sin(angle) * force * 1.5;
                }
            }
        }

        draw() {
            // Pick particle color depending on the theme
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            ctx.fillStyle = isDark ? 'rgba(0, 240, 255, 0.65)' : 'rgba(0, 85, 255, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    // Capture mouse inside canvas
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Animation Loop
    let animationFrameId;
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw and update connections
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const strokeColor = isDark ? '0, 240, 255' : '0, 85, 255';

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    let alpha = (1 - (dist / connectionDistance)) * 0.15;
                    ctx.strokeStyle = `rgba(${strokeColor}, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }

        animationFrameId = requestAnimationFrame(animateParticles);
    }

    resizeCanvas();
    animateParticles();


    // 4. Hero Subtitle Typewriter Effect
    const typingSpan = document.getElementById('typing-text');
    const words = ["ECE Student", "Tech Enthusiast", "Future Innovator", "Embedded Systems Learner", "Cloud Sec Practitioner"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeEffect() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            charIndex--;
            typingSpeed = 50; // Deletes faster
        } else {
            charIndex++;
            typingSpeed = 100;
        }

        typingSpan.textContent = currentWord.substring(0, charIndex);

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(typeEffect, typingSpeed);
    }
    
    // Kickstart typewriter
    setTimeout(typeEffect, 1000);


    // 5. 3D Tilt Card Effects & Radial Glow tracking
    const tiltCards = document.querySelectorAll('.hover-tilt');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within element
            const y = e.clientY - rect.top;  // y position within element
            
            // Set mouse coordinates as CSS custom properties (for background radial glow)
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // Compute tilt parameters (ranging from -10 to +10 degrees)
            const width = rect.width;
            const height = rect.height;
            const tiltX = ((y / height) - 0.5) * -12; // tilt around X axis based on vertical mouse pos
            const tiltY = ((x / width) - 0.5) * 12;   // tilt around Y axis based on horizontal mouse pos

            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            // Reset transforms smoothly
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        });
    });


    // 6. Navigation Bar Scroll Handling
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });


    // 7. Scroll Spy & Active Nav Item Indicators
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const scrollSpyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    if (link.getAttribute('data-sec') === activeId) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, {
        rootMargin: '-30% 0px -60% 0px' // Detect sections when they take up key viewport heights
    });

    sections.forEach(section => scrollSpyObserver.observe(section));


    // 8. IntersectionObserver for Reveal Animations & Skill Fill triggers
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it is a skills container, animate progress bars
                if (entry.target.classList.contains('skills-category-card')) {
                    const fills = entry.target.querySelectorAll('.progress-bar-fill');
                    fills.forEach(fill => {
                        const targetWidth = fill.getAttribute('data-width');
                        fill.style.width = targetWidth;
                    });
                }
                
                // Stop observing once animated
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // 9. Light/Dark Theme Switcher Logic
    const themeToggle = document.getElementById('theme-toggle');
    const rootHtml = document.documentElement;

    // Load theme setting
    const savedTheme = localStorage.getItem('theme') || 'dark';
    rootHtml.setAttribute('data-theme', savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = rootHtml.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        rootHtml.setAttribute('data-theme', nextTheme);
        localStorage.setItem('theme', nextTheme);
        
        // Force particle colors to adjust immediately on theme switch
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });


    // 10. Mobile Navigation Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });


    // 11. Contact Form Submissions Simulation
    const contactForm = document.getElementById('contact-form');
    const feedbackOverlay = document.getElementById('form-feedback');
    const feedbackClose = document.getElementById('feedback-close-btn');
    const feedbackIcon = document.getElementById('feedback-icon');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackDesc = document.getElementById('feedback-desc');
    const submitBtn = document.getElementById('form-submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Visual state changes
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Encrypting Signal...</span><i data-lucide="loader"></i>';
            if (typeof lucide !== 'undefined') lucide.createIcons();

            // Simulate server network ping
            setTimeout(() => {
                // Success State mock
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                if (typeof lucide !== 'undefined') lucide.createIcons();

                // Setup feedback details
                feedbackIcon.setAttribute('data-lucide', 'shield-check');
                feedbackIcon.className = 'feedback-icon';
                feedbackTitle.textContent = 'Transmission Successful';
                feedbackDesc.textContent = 'Your message has been encrypted and successfully sent to Karthikeyan.';
                
                if (typeof lucide !== 'undefined') lucide.createIcons();
                
                feedbackOverlay.classList.add('active');
                contactForm.reset();
            }, 1800);
        });
    }

    if (feedbackClose) {
        feedbackClose.addEventListener('click', () => {
            feedbackOverlay.classList.remove('active');
        });
    }

    // 12. Certificates Hologram Modal Logic
    const certModal = document.getElementById('cert-modal');
    const certModalClose = document.getElementById('cert-modal-close-btn');
    const certViewButtons = document.querySelectorAll('.btn-cert-view');
    
    const holoCourseTitle = document.getElementById('holo-course-title');
    const holoCourseDesc = document.getElementById('holo-course-desc');
    const holoCertId = document.getElementById('holo-cert-id');
    const holoCertHash = document.getElementById('holo-cert-hash');

    // Helper to generate a dummy SHA-256 style hash for sci-fi look
    function generateHoloHash(id) {
        let hash = "";
        const chars = "abcdef0123456789";
        // Seed based on ID to keep it consistent
        let seed = 0;
        for (let i = 0; i < id.length; i++) {
            seed += id.charCodeAt(i);
        }
        for (let i = 0; i < 24; i++) {
            const index = Math.abs(Math.sin(seed + i) * 10000) % chars.length;
            hash += chars[Math.floor(index)];
        }
        return hash.substring(0, 8) + "..." + hash.substring(16, 24);
    }

    certViewButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const certId = btn.getAttribute('data-cert-id');
            const certTitle = btn.getAttribute('data-cert-title');
            const certIssuer = btn.getAttribute('data-cert-issuer');
            const certDesc = btn.getAttribute('data-cert-desc');
            
            // Set details in modal
            holoCourseTitle.textContent = certTitle;
            holoCourseDesc.textContent = certDesc;
            holoCertId.textContent = certId;
            holoCertHash.textContent = generateHoloHash(certId).toUpperCase();
            
            // Open modal
            certModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock body scroll
        });
    });

    function closeCertModal() {
        certModal.classList.remove('active');
        document.body.style.overflow = ''; // Unlock scroll
    }

    if (certModalClose) {
        certModalClose.addEventListener('click', closeCertModal);
    }

    // Close modal on clicking outside content area
    if (certModal) {
        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) {
                closeCertModal();
            }
        });
    }
});
