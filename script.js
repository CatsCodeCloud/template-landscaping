// ===== IMMEDIATE JAVASCRIPT DETECTION =====
// Add js-enabled class immediately to enable animations
document.documentElement.classList.add('js-enabled');
document.body.classList.add('js-enabled');

// Debug: Log when script loads
console.log('Script loaded, js-enabled class added');

// ===== DOM CONTENT LOADED EVENT =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initNavigation();
    initProjectFilters();
    initTestimonialSlider();
    initFormValidation();
    initScrollAnimations();
    initSmoothScrolling();
});

// ===== NAVIGATION FUNCTIONALITY =====
function initNavigation() {
    const header = document.querySelector('.header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Check if mobile navigation elements exist
    if (!navToggle || !navMenu) {
        console.log('Mobile navigation elements not found');
        return;
    }

    // Sticky header with blur effect on scroll
    function handleScroll() {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    // Mobile navigation toggle
    function toggleMobileNav() {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        
        console.log('Mobile nav toggled:', navMenu.classList.contains('active'));
    }

    // Close mobile nav when clicking on a link
    function closeMobileNav() {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Event listeners
    window.addEventListener('scroll', handleScroll);
    
    // Only add click listener if navToggle exists and is visible
    if (navToggle) {
        navToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleMobileNav();
        });
    }
    
    navLinks.forEach(link => {
        link.addEventListener('click', closeMobileNav);
    });

    // Close mobile nav when clicking outside
    document.addEventListener('click', function(e) {
        if (navToggle && navMenu && !navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            closeMobileNav();
        }
    });

    // Handle escape key for mobile nav
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            closeMobileNav();
        }
    });
}

// ===== PROJECT FILTERS FUNCTIONALITY =====
function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    function filterProjects(category) {
        projectCards.forEach(card => {
            const cardCategory = card.dataset.category;
            const shouldShow = category === 'all' || cardCategory === category;
            
            if (shouldShow) {
                card.classList.remove('hidden');
                card.style.display = 'block';
                // Trigger reflow for animation
                card.offsetHeight;
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    function setActiveFilter(activeButton) {
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        
        activeButton.classList.add('active');
        activeButton.setAttribute('aria-pressed', 'true');
    }

    // Add event listeners to filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.dataset.filter;
            setActiveFilter(this);
            filterProjects(filter);
        });

        // Handle keyboard navigation
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

// ===== TESTIMONIAL SLIDER FUNCTIONALITY =====
function initTestimonialSlider() {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
        // Hide all testimonials
        testimonials.forEach(testimonial => {
            testimonial.classList.remove('active');
        });

        // Remove active class from all dots
        dots.forEach(dot => {
            dot.classList.remove('active');
        });

        // Show current testimonial and activate corresponding dot
        if (testimonials[index] && dots[index]) {
            testimonials[index].classList.add('active');
            dots[index].classList.add('active');
        }
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % testimonials.length;
        showSlide(currentSlide);
    }

    function goToSlide(index) {
        currentSlide = index;
        showSlide(currentSlide);
        resetInterval();
    }

    function startInterval() {
        slideInterval = setInterval(nextSlide, 6000); // 6 seconds
    }

    function resetInterval() {
        clearInterval(slideInterval);
        startInterval();
    }

    // Add click event listeners to dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
        
        // Handle keyboard navigation
        dot.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                goToSlide(index);
            }
        });
    });

    // Pause slider on hover
    const sliderContainer = document.querySelector('.testimonial-slider');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
        sliderContainer.addEventListener('mouseleave', startInterval);
    }

    // Initialize slider
    showSlide(currentSlide);
    startInterval();

    // Handle visibility change (pause when tab is not active)
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            clearInterval(slideInterval);
        } else {
            startInterval();
        }
    });
}

// ===== FORM VALIDATION FUNCTIONALITY =====
function initFormValidation() {
    const form = document.getElementById('contact');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const messageInput = document.getElementById('message');

    // Validation patterns
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;

    function showError(input, message) {
        const errorElement = document.getElementById(input.name + '-error');
        if (errorElement) {
            errorElement.textContent = message;
            input.classList.add('error');
            input.setAttribute('aria-invalid', 'true');
        }
    }

    function clearError(input) {
        const errorElement = document.getElementById(input.name + '-error');
        if (errorElement) {
            errorElement.textContent = '';
            input.classList.remove('error');
            input.setAttribute('aria-invalid', 'false');
        }
    }

    function validateName(input) {
        const value = input.value.trim();
        if (!value) {
            showError(input, 'Name is required');
            return false;
        } else if (value.length < 2) {
            showError(input, 'Name must be at least 2 characters');
            return false;
        }
        clearError(input);
        return true;
    }

    function validateEmail(input) {
        const value = input.value.trim();
        if (!value) {
            showError(input, 'Email is required');
            return false;
        } else if (!emailPattern.test(value)) {
            showError(input, 'Please enter a valid email address');
            return false;
        }
        clearError(input);
        return true;
    }

    function validatePhone(input) {
        const value = input.value.trim();
        if (value && !phonePattern.test(value.replace(/[\s\-\(\)]/g, ''))) {
            showError(input, 'Please enter a valid phone number');
            return false;
        }
        clearError(input);
        return true;
    }

    function validateMessage(input) {
        const value = input.value.trim();
        if (value && value.length > 1000) {
            showError(input, 'Message must be less than 1000 characters');
            return false;
        }
        clearError(input);
        return true;
    }

    // Real-time validation
    nameInput.addEventListener('blur', () => validateName(nameInput));
    nameInput.addEventListener('input', () => {
        if (nameInput.classList.contains('error')) {
            validateName(nameInput);
        }
    });

    emailInput.addEventListener('blur', () => validateEmail(emailInput));
    emailInput.addEventListener('input', () => {
        if (emailInput.classList.contains('error')) {
            validateEmail(emailInput);
        }
    });

    phoneInput.addEventListener('blur', () => validatePhone(phoneInput));
    phoneInput.addEventListener('input', () => {
        if (phoneInput.classList.contains('error')) {
            validatePhone(phoneInput);
        }
    });

    messageInput.addEventListener('blur', () => validateMessage(messageInput));
    messageInput.addEventListener('input', () => {
        if (messageInput.classList.contains('error')) {
            validateMessage(messageInput);
        }
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Validate all fields
        const isNameValid = validateName(nameInput);
        const isEmailValid = validateEmail(emailInput);
        const isPhoneValid = validatePhone(phoneInput);
        const isMessageValid = validateMessage(messageInput);

        const isFormValid = isNameValid && isEmailValid && isPhoneValid && isMessageValid;

        if (isFormValid) {
            // Show success message
            showSuccessMessage();
            
            // Reset form
            form.reset();
            
            // Clear any remaining error states
            [nameInput, emailInput, phoneInput, messageInput].forEach(input => {
                clearError(input);
            });
        } else {
            // Focus on first invalid field
            const firstInvalidField = form.querySelector('.error');
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
        }
    });

    function showSuccessMessage() {
        // Create success message element
        const successMessage = document.createElement('div');
        successMessage.innerHTML = `
            <div style="
                background-color: #10B981;
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                margin-bottom: 1rem;
                text-align: center;
                font-weight: 500;
            ">
                ✅ Thank you! Your message has been sent successfully. We'll get back to you soon.
            </div>
        `;

        // Insert before form
        form.parentNode.insertBefore(successMessage, form);

        // Remove success message after 5 seconds
        setTimeout(() => {
            successMessage.remove();
        }, 5000);

        // Scroll to success message
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    // Check if we're on mobile - disable animations for better performance
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        // On mobile, show all elements immediately
        const allElements = document.querySelectorAll(`
            .hero-text, .hero-visual, .premium-card, .benefit-card,
            .project-card, .process-step, .blog-card, .testimonial-slider,
            .contact-form, .section-title, .section-subtitle, .section-badge
        `);
        
        allElements.forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.classList.add('animated');
        });
        return;
    }

    // Desktop animation setup with enhanced options
    const observerOptions = {
        threshold: 0.05, // Lower threshold for earlier detection
        rootMargin: '0px 0px -20px 0px' // Less aggressive margin
    };
    
    console.log('Setting up scroll animations for desktop');

    // Define animation types for different elements
    const animationConfig = {
        '.hero-text': 'fade-in-left',
        '.hero-visual': 'fade-in-right',
        '.premium-card': 'fade-in',
        '.benefit-card': 'fade-in-bounce',
        '.project-card': 'fade-in-scale',
        '.process-step': 'fade-in-left',
        '.blog-card': 'fade-in',
        '.testimonial-slider': 'fade-in-scale',
        '.contact-form': 'fade-in'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            console.log('Observer triggered for:', entry.target.className, 'isIntersecting:', entry.isIntersecting);
            
            if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                // Determine animation type based on element
                let animationType = 'fade-in'; // default
                
                for (const [selector, animation] of Object.entries(animationConfig)) {
                    if (entry.target.matches(selector)) {
                        animationType = animation;
                        break;
                    }
                }
                
                console.log('Applying animation:', animationType, 'to element:', entry.target);
                
                // Add animation classes
                entry.target.classList.add('animated', animationType);
                
                // Add animate-group class to parent containers for staggered effects
                const parent = entry.target.parentElement;
                if (parent && (parent.classList.contains('services-layout') || 
                              parent.classList.contains('benefits-grid') || 
                              parent.classList.contains('projects-grid') ||
                              parent.classList.contains('process-steps'))) {
                    parent.classList.add('animate-group');
                }
                
                // Unobserve to prevent re-triggering
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Elements to animate with specific selectors
    const animateElements = document.querySelectorAll(`
        .hero-text,
        .hero-visual,
        .premium-card,
        .benefit-card,
        .project-card,
        .process-step,
        .blog-card,
        .testimonial-slider,
        .contact-form
    `);

    // Set up animations
    console.log('Found', animateElements.length, 'elements to animate');
    
    animateElements.forEach((el, index) => {
        if (!el.classList.contains('animated')) {
            console.log('Setting up observer for element:', el.className);
            observer.observe(el);
        }
    });

    // Enhanced title observer with different animations
    const titleObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('title-animated')) {
                // Different animations for different title types
                let titleAnimation = 'fade-in-title';
                
                if (entry.target.classList.contains('section-badge')) {
                    titleAnimation = 'fade-in-bounce';
                } else if (entry.target.classList.contains('section-title')) {
                    titleAnimation = 'fade-in-title';
                } else if (entry.target.classList.contains('section-subtitle')) {
                    titleAnimation = 'fade-in-title';
                }
                
                entry.target.classList.add('title-animated', titleAnimation);
                titleObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -30px 0px'
    });

    // Titles and badges
    const titleElements = document.querySelectorAll('.section-title, .section-subtitle, .section-badge');
    titleElements.forEach((el) => {
        if (!el.classList.contains('title-animated')) {
            titleObserver.observe(el);
        }
    });

    // Special handling for hero stats with staggered animation
    const heroStatsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('stats-animated')) {
                const statItems = entry.target.querySelectorAll('.stat-item');
                statItems.forEach((item, index) => {
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                        item.classList.add('fade-in-bounce');
                    }, index * 150);
                });
                entry.target.classList.add('stats-animated');
                heroStatsObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        // Initially hide stat items
        const statItems = heroStats.querySelectorAll('.stat-item');
        statItems.forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        });
        heroStatsObserver.observe(heroStats);
    }
}

// ===== SMOOTH SCROLLING =====
function initSmoothScrolling() {
    // Handle smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== UTILITY FUNCTIONS =====

// Debounce function for performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Enhanced scroll handler with throttling
const throttledScrollHandler = throttle(function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}, 16); // ~60fps

// Replace the original scroll event listener
window.removeEventListener('scroll', function() {}); // Remove if exists
window.addEventListener('scroll', throttledScrollHandler);

// ===== ACCESSIBILITY ENHANCEMENTS =====

// Enhanced keyboard navigation
document.addEventListener('keydown', function(e) {
    // Handle tab navigation for custom elements
    if (e.key === 'Tab') {
        // Add focus-visible class for keyboard users
        document.body.classList.add('keyboard-navigation');
    }
});

// Remove focus-visible class on mouse interaction
document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// Enhanced focus management for modal-like elements
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    element.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    });
}

// Apply focus trap to mobile navigation when active
const navMenu = document.querySelector('.nav-menu');
if (navMenu) {
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (navMenu.classList.contains('active')) {
                    trapFocus(navMenu);
                }
            }
        });
    });
    
    observer.observe(navMenu, { attributes: true });
}

// ===== PERFORMANCE OPTIMIZATIONS =====

// Lazy loading for images (if not supported natively)
if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading is supported
    console.log('Native lazy loading is supported');
} else {
    // Fallback for older browsers
    const images = document.querySelectorAll('img[loading="lazy"]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Preload critical resources
function preloadCriticalResources() {
    const criticalImages = [
        'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop&crop=center'
    ];

    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
}

// Initialize preloading
preloadCriticalResources();

// ===== ERROR HANDLING =====

// Global error handler for JavaScript errors
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    // In production, you might want to send this to an error tracking service
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    e.preventDefault();
});

// ===== ANALYTICS & TRACKING (Placeholder) =====

// Track form submissions
function trackFormSubmission(formData) {
    // Placeholder for analytics tracking
    console.log('Form submitted:', formData);
    // Example: gtag('event', 'form_submit', { 'form_name': 'contact' });
}

// Track project filter usage
function trackProjectFilter(filter) {
    // Placeholder for analytics tracking
    console.log('Project filter used:', filter);
    // Example: gtag('event', 'filter_projects', { 'filter_type': filter });
}

// ===== FALLBACK FOR FAILED ANIMATIONS =====
// Ensure all elements become visible after 2 seconds if animations fail
setTimeout(() => {
    const potentiallyHiddenElements = document.querySelectorAll(`
        .hero-text, .hero-visual, .premium-card, .benefit-card,
        .project-card, .process-step, .blog-card, .testimonial-slider,
        .contact-form, .section-title, .section-subtitle, .section-badge
    `);
    
    potentiallyHiddenElements.forEach(el => {
        // Check if element is still hidden and not animated
        const computedStyle = window.getComputedStyle(el);
        const isHidden = computedStyle.opacity === '0' || computedStyle.opacity < '0.1';
        
        if (isHidden && !el.classList.contains('animated') && !el.classList.contains('title-animated')) {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.classList.add('animated');
            console.log('Fallback: Made element visible', el);
        }
    });
}, 2000);

// Immediate check for elements already in viewport
setTimeout(() => {
    const allElements = document.querySelectorAll(`
        .hero-text, .hero-visual, .premium-card, .benefit-card,
        .project-card, .process-step, .blog-card, .testimonial-slider,
        .contact-form, .section-title, .section-subtitle, .section-badge
    `);
    
    allElements.forEach(el => {
        // Check if element is in viewport and not animated
        const rect = el.getBoundingClientRect();
        const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isInViewport && !el.classList.contains('animated') && !el.classList.contains('title-animated')) {
            console.log('Immediate animation for visible element:', el.className);
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.classList.add('animated');
        }
    });
}, 200);

// Additional immediate fallback for hero elements
setTimeout(() => {
    const heroElements = document.querySelectorAll('.hero-text, .hero-visual');
    heroElements.forEach(el => {
        if (!el.classList.contains('animated')) {
            console.log('Hero fallback triggered for:', el.className);
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.classList.add('animated');
        }
    });
}, 500);

// ===== PARALLAX SCROLL EFFECTS =====
function initParallaxEffects() {
    // Only enable on desktop for performance
    if (window.innerWidth <= 768) return;

    let ticking = false;

    function updateParallax() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.hero-image-bg, .floating-card');
        
        parallaxElements.forEach((element, index) => {
            const speed = 0.5 + (index * 0.2); // Different speeds for different elements
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });

        // Subtle background movement for sections
        const sections = document.querySelectorAll('.services, .why-us, .testimonials');
        sections.forEach((section, index) => {
            const rect = section.getBoundingClientRect();
            const speed = 0.1;
            const yPos = (window.innerHeight - rect.top) * speed;
            
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const bgElement = section.querySelector('::before');
                if (bgElement) {
                    section.style.setProperty('--parallax-y', `${yPos}px`);
                }
            }
        });

        ticking = false;
    }

    function requestParallaxUpdate() {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }

    // Throttled scroll listener
    window.addEventListener('scroll', requestParallaxUpdate, { passive: true });
    
    // Initial call
    updateParallax();
}

// ===== ENHANCED CARD INTERACTIONS =====
function initCardInteractions() {
    const cards = document.querySelectorAll('.premium-card, .benefit-card, .project-card, .blog-card');
    
    cards.forEach(card => {
        // Add floating class to some cards for variety
        if (Math.random() > 0.5) {
            card.classList.add('floating-element');
        }

        // Enhanced mouse enter/leave effects
        card.addEventListener('mouseenter', function() {
            // Add a subtle glow effect
            this.style.boxShadow = `${this.style.boxShadow}, 0 0 30px rgba(14, 122, 75, 0.15)`;
            
            // Slightly scale up images inside
            const img = this.querySelector('img');
            if (img) {
                img.style.transform = 'scale(1.1)';
            }
        });

        card.addEventListener('mouseleave', function() {
            // Reset styles
            this.style.boxShadow = '';
            
            const img = this.querySelector('img');
            if (img) {
                img.style.transform = 'scale(1)';
            }
        });
    });
}

// ===== SCROLL PROGRESS INDICATOR =====
function initScrollProgress() {
    // Create progress bar
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
        z-index: 9999;
        transition: width 0.1s ease-out;
    `;
    document.body.appendChild(progressBar);

    // Update progress on scroll
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    }, { passive: true });
}

// Update the DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - initializing...');
    
    // Initialize all functionality
    initNavigation();
    initProjectFilters();
    initTestimonialSlider();
    initFormValidation();
    
    // Small delay to ensure CSS has loaded
    setTimeout(() => {
        initScrollAnimations();
        initSmoothScrolling();
        initParallaxEffects();
        initCardInteractions();
        initScrollProgress();
        
        console.log('All features initialized');
    }, 100);
});

// ===== MANUAL ANIMATION TRIGGER (for debugging) =====
function triggerAllAnimations() {
    const allElements = document.querySelectorAll(`
        .hero-text, .hero-visual, .premium-card, .benefit-card,
        .project-card, .process-step, .blog-card, .testimonial-slider,
        .contact-form
    `);
    
    allElements.forEach((el, index) => {
        if (!el.classList.contains('animated')) {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
                el.classList.add('animated', 'fade-in');
                console.log('Manual animation triggered for:', el.className);
            }, index * 100);
        }
    });
}

// Make function available globally for debugging
window.triggerAllAnimations = triggerAllAnimations;

// ===== INITIALIZATION COMPLETE =====
console.log('GreenScape Pro website initialized successfully! 🌿');
console.log('To manually trigger animations, run: triggerAllAnimations()');

// Additional check after everything loads
window.addEventListener('load', function() {
    console.log('Window fully loaded, checking for hidden elements...');
    
    setTimeout(() => {
        const hiddenElements = document.querySelectorAll(`
            .premium-card:not(.animated),
            .benefit-card:not(.animated),
            .project-card:not(.animated),
            .process-step:not(.animated),
            .blog-card:not(.animated)
        `);
        
        if (hiddenElements.length > 0) {
            console.log('Found', hiddenElements.length, 'hidden elements, making them visible');
            hiddenElements.forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
                el.classList.add('animated');
            });
        }
    }, 1000);
});
