// Constants
const ANIMATION_DELAYS = {
    PRELOADER: 2000,
    TYPING: 1000,
    TYPING_SPEED: 50,
    STAGGER_BASE: 150
};

const SCROLL_THRESHOLDS = {
    NAVBAR_CHANGE: 50,
    BACK_TO_TOP: 300
};


// Utility: Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Utility: Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Preloader functionality
window.addEventListener('load', function() {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        document.body.style.overflow = 'auto';
    }, ANIMATION_DELAYS.PRELOADER);
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Navbar background change on scroll (debounced for performance)
const handleNavbarScroll = debounce(function() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        navbar.style.backgroundColor = window.scrollY > SCROLL_THRESHOLDS.NAVBAR_CHANGE 
            ? 'rgba(10, 10, 10, 0.95)' 
            : 'rgba(10, 10, 10, 0.9)';
    }
}, 10);

window.addEventListener('scroll', handleNavbarScroll);

// Typing animation for hero subtitle
function initTypingAnimation() {
    const heroSubtitle = document.querySelector('.hero-subtitle');
    if (!heroSubtitle) return;
    
    const text = heroSubtitle.textContent;
    heroSubtitle.textContent = '';
    let i = 0;

    function typeWriter() {
        if (i < text.length) {
            heroSubtitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, ANIMATION_DELAYS.TYPING_SPEED);
        }
    }

    setTimeout(typeWriter, ANIMATION_DELAYS.TYPING);
}

// Unified Intersection Observer for scroll animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const elementsToObserve = new Map();
    let observedCount = 0;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = elementsToObserve.get(entry.target) || 0;
                setTimeout(() => {
                    entry.target.classList.add('fade-in-up');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe sections with staggered delays, but skip any sections already handled by global reveal
    document.querySelectorAll('section').forEach(section => {
        if (section.classList.contains('reveal-initialized')) return;
        elementsToObserve.set(section, observedCount * 200);
        observer.observe(section);
        observedCount++;
    });
}

// Project tiles hover effect with enhanced animations
function initProjectTileEffects() {
    const projectTiles = document.querySelectorAll('.project-tile');
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    projectTiles.forEach(tile => {
        tile.addEventListener('mouseenter', function(e) {
            const rect = tile.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 15;
            const rotateY = (centerX - x) / 15;

            tile.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(15px)`;
        });

        tile.addEventListener('mouseleave', function() {
            tile.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        });
    });
}

// Featured project animation on scroll
function initFeaturedProjectAnimation() {
    const featuredProject = document.querySelector('.featured-project');
    if (!featuredProject) return;

    // If global reveal is handling this element, skip to avoid double animation
    if (featuredProject.classList.contains('reveal-initialized')) return;

    const featuredObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                featuredObserver.unobserve(entry.target);
                featuredObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });

    featuredProject.style.opacity = '0';
    featuredProject.style.transform = 'translateY(50px)';
    featuredProject.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    featuredObserver.observe(featuredProject);
}

// Project tiles staggered animation
function initProjectTilesAnimation() {
    const projectTiles = document.querySelectorAll('.project-tile');
    const projectsSection = document.querySelector('.projects');
    if (!projectsSection || projectTiles.length === 0) return;

    // If global reveal is handling the projects section, skip to avoid duplicate animations
    if (projectsSection.classList.contains('reveal-initialized')) return;

    const tilesObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                projectTiles.forEach((tile, index) => {
                    setTimeout(() => {
                        tile.style.opacity = '1';
                        tile.style.transform = 'translateY(0)';
                    }, index * ANIMATION_DELAYS.STAGGER_BASE);
                });
                tilesObserver.unobserve(entry.target);
                tilesObserver.disconnect();
            }
        });
    }, { threshold: 0.1 });

    projectTiles.forEach(tile => {
        tile.style.opacity = '0';
        tile.style.transform = 'translateY(30px)';
        tile.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    tilesObserver.observe(projectsSection);
}

// Mobile menu toggle (for responsive design)
function initMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.querySelector('.nav-toggle');
    
    if (!navMenu || !navToggle) return;

    function closeMenuOnClickOutside(e) {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            document.removeEventListener('click', closeMenuOnClickOutside);
        }
    }

    navToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        navMenu.classList.toggle('active');

        if (navMenu.classList.contains('active')) {
            setTimeout(() => {
                document.addEventListener('click', closeMenuOnClickOutside);
            }, 0);
        } else {
            document.removeEventListener('click', closeMenuOnClickOutside);
        }
    });

    // Close menu when clicking on a link
    navMenu.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') {
            navMenu.classList.remove('active');
            document.removeEventListener('click', closeMenuOnClickOutside);
        }
    });

    // Show/hide mobile menu based on screen size
    const checkScreenSize = debounce(function() {
        if (window.innerWidth <= 768) {
            navMenu.classList.add('mobile-menu');
        } else {
            navMenu.classList.remove('mobile-menu', 'active');
            document.removeEventListener('click', closeMenuOnClickOutside);
        }
    }, 150);

    window.addEventListener('resize', checkScreenSize);
    checkScreenSize();
}


// Initialize EmailJS
// WARNING: API keys should be kept secure on the backend, not exposed in client-side code
// TODO: Move this to a backend service for production use
(function(){
    if (typeof emailjs !== 'undefined') {
        emailjs.init("S1Iuz0u6tLcEkAl52");
    }
})();

// Contact form submission with validation and EmailJS
function initContactForm() {
    const contactForm = document.querySelector('.contact-form');
    if (!contactForm) return;
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const statusMessage = document.getElementById('submit-status');

    // Helper to show inline messages
    function showMessage(message, isError = false) {
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.style.color = isError ? '#ff6b6b' : '#00d4ff';
            statusMessage.style.marginTop = '15px';
            statusMessage.style.fontSize = '0.95rem';
        }
    }

    function clearErrors() {
        const errorMessages = contactForm.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.textContent = '');
    }

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        clearErrors();

        // Get form values
        const nameInput = contactForm.querySelector('#name');
        const emailInput = contactForm.querySelector('#email');
        const messageInput = contactForm.querySelector('#message');
        
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        // Validation
        let hasError = false;

        if (!name) {
            document.getElementById('name-error').textContent = 'Name is required';
            hasError = true;
        }

        if (!email) {
            document.getElementById('email-error').textContent = 'Email is required';
            hasError = true;
        } else if (!isValidEmail(email)) {
            document.getElementById('email-error').textContent = 'Please enter a valid email';
            hasError = true;
        }

        if (!message) {
            document.getElementById('message-error').textContent = 'Message is required';
            hasError = true;
        }

        if (hasError) return;

        // Show loading state
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        showMessage('');

        // Check if EmailJS is available
        if (typeof emailjs === 'undefined') {
            showMessage('Email service not available. Please try again later.', true);
            submitBtn.textContent = 'Send Message';
            submitBtn.disabled = false;
            return;
        }

        // Prepare email parameters
        // WARNING: Exposing email address in client code is not recommended for production
        const templateParams = {
            from_name: name,
            from_email: email,
            message: message,
            to_email: 'pavel.stojoski332@gmail.com'
        };

        // Send email using EmailJS
        emailjs.send('service_yt8gf6k', 'template_uhx7wmr', templateParams)
            .then(function(response) {
                showMessage('Thank you! Your message has been sent successfully.');
                contactForm.reset();
            })
            .catch(function(error) {
                console.error('Email send failed:', error);
                showMessage('Sorry, there was an error. Please try again or contact directly via GitHub.', true);
            })
            .finally(function() {
                submitBtn.textContent = 'Send Message';
                submitBtn.disabled = false;
            });
    });
}

// Scroll progress indicator (debounced for performance)
function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);

    const updateProgress = debounce(function() {
        const scrollTop = window.pageYOffset;
        const docHeight = document.body.offsetHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = Math.min(scrollPercent, 100) + '%';
    }, 10);

    window.addEventListener('scroll', updateProgress);
    updateProgress(); // Initialize progress bar width on load
}

// Skills animation on scroll
function initSkillsAnimation() {
    const skillTags = document.querySelectorAll('.skill-tag');
    const skillsSection = document.querySelector('.skills');
    
    if (!skillsSection || skillTags.length === 0) return;

    // If global reveal is handling the skills section, skip to avoid duplicate animations
    if (skillsSection.classList.contains('reveal-initialized')) return;

    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                skillTags.forEach((tag, index) => {
                    setTimeout(() => {
                        tag.classList.add('animate');
                    }, index * 100);
                });
                skillsObserver.unobserve(entry.target);
                skillsObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });

    skillsObserver.observe(skillsSection);
}

// Back to top button (debounced for performance)
function initBackToTop() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopBtn);

    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    const toggleButton = debounce(function() {
        if (window.pageYOffset > SCROLL_THRESHOLDS.BACK_TO_TOP) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    }, 100);

    window.addEventListener('scroll', toggleButton);
}

// Show More Projects functionality
function initShowMoreProjects() {
    const showMoreBtn = document.getElementById('show-more-btn');
    const projectsMasonry = document.getElementById('projects-masonry');
    
    if (!showMoreBtn || !projectsMasonry) return;

    // Get all project tiles
    const allProjectTiles = projectsMasonry.querySelectorAll('.project-tile');
    const projectsToShow = 3; // Number of projects to show initially
    let isExpanded = false;

    // Hide projects beyond the initial count
    allProjectTiles.forEach((tile, index) => {
        if (index >= projectsToShow) {
            tile.classList.add('hidden');
        }
    });

    // If there are no hidden projects, hide the button
    if (allProjectTiles.length <= projectsToShow) {
        showMoreBtn.style.display = 'none';
    }

    // Toggle show/hide on button click
    showMoreBtn.addEventListener('click', function() {
        isExpanded = !isExpanded;

        allProjectTiles.forEach((tile, index) => {
            if (index >= projectsToShow) {
                if (isExpanded) {
                    tile.classList.remove('hidden');
                    tile.classList.add('visible');
                } else {
                    tile.classList.remove('visible');
                    tile.classList.add('hidden');
                }
            }
        });

        // Update button text and aria-expanded
        showMoreBtn.textContent = isExpanded ? 'Show Less Projects' : 'Show More Projects';
        showMoreBtn.setAttribute('aria-expanded', isExpanded);
    });
}

// Skills Tab functionality
function initSkillsTabs() {
    const tabButtons = document.querySelectorAll('.skill-tab-btn');
    const skillPanels = document.querySelectorAll('.skill-panel');
    
    if (tabButtons.length === 0 || skillPanels.length === 0) return;

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and panels
            tabButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
            });
            skillPanels.forEach(panel => panel.classList.remove('active'));
            
            // Add active class to clicked button and corresponding panel
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');
            const activePanel = document.getElementById(tabName);
            if (activePanel) {
                activePanel.classList.add('active');
            }
        });
    });
}

// Global reveal-on-scroll functionality: apply `.reveal` to elements and add `.reveal-visible` when they intersect
function initGlobalReveal() {
    // Configurable options are read from `window.REVEAL_OPTIONS` if present.
    // Presets can be set via `setRevealTiming('earlier'|'default'|'later')` (see below).
    const options = window.REVEAL_OPTIONS || { threshold: 0.12, rootMargin: '0px 0px -5% 0px' };

    const selectors = [
        'section',
        '.hero-content',
        '.about-content',
        '.featured-project',
        '.project-tile',
        '.project-mockup',
        '.skill-card',
        '.tile-content',
        '.contact-content',
        '.footer-content'
    ].join(', ');

    const elems = document.querySelectorAll(selectors);
    if (!elems || elems.length === 0) return;

    // If an existing observer exists, disconnect it so we can re-initialize with new options
    if (window.__globalRevealObserver) {
        try { window.__globalRevealObserver.disconnect(); } catch (e) {}
        window.__globalRevealObserver = null;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;

                // allow per-element data-delay (ms) or fall back to no delay
                const delayAttr = el.getAttribute('data-reveal-delay') || el.getAttribute('data-delay');
                const delay = delayAttr ? parseInt(delayAttr, 10) : 0;

                if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);

                setTimeout(() => {
                    el.classList.add('reveal-visible');
                }, delay);

                obs.unobserve(el);
            }
        });
    }, options);

    elems.forEach((el, i) => {
        // don't reinitialize same element twice
        if (!el.classList.contains('reveal-initialized')) {
            el.classList.add('reveal');
            el.classList.add('reveal-initialized');
            observer.observe(el);
        }
    });

    // store observer globally so it can be re-used/cleared when changing timing
    window.__globalRevealObserver = observer;
}

// Helper to change reveal timing presets and re-init observer.
// Usage: setRevealTiming('earlier') | setRevealTiming('default') | setRevealTiming('later')
function setRevealTiming(preset) {
    switch ((preset || '').toLowerCase()) {
        case 'earlier':
            // trigger earlier (element enters sooner)
            window.REVEAL_OPTIONS = { threshold: 0.05, rootMargin: '0px 0px -50% 0px' };
            break;
        case 'later':
            // trigger later (element must be more in view)
            window.REVEAL_OPTIONS = { threshold: 0.35, rootMargin: '0px 0px 10% 0px' };
            break;
        default:
            window.REVEAL_OPTIONS = { threshold: 0.12, rootMargin: '0px 0px -5% 0px' };
            break;
    }

    // Remove any existing reveal classes so animations can replay when re-initialized
    const all = document.querySelectorAll('.reveal, .reveal-visible, .reveal-initialized');
    all.forEach(el => {
        el.classList.remove('reveal-visible');
        el.classList.remove('reveal-initialized');
        el.classList.remove('reveal');
        el.style.removeProperty('--reveal-delay');
    });

    // Re-init the global reveal with the new options
    initGlobalReveal();
}


// Copyright year update functionality
function initCopyrightYear() {
    const yearElement = document.getElementById('year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// Main initialization function - consolidates all DOMContentLoaded listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all features
    initGlobalReveal();
    initTypingAnimation();
    initScrollAnimations();
    initProjectTileEffects();
    initFeaturedProjectAnimation();
    initProjectTilesAnimation();
    initMobileMenu();
    initContactForm();
    initScrollProgress();
    initSkillsAnimation();
    initBackToTop();
    initShowMoreProjects();
    initSkillsTabs();
    initCopyrightYear();
});
