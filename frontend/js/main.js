// Main JavaScript file for Swift Agency

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeScrollEffects();
    initializeAnimations();
    initializeUtilities();
    initializeServicesAutoScroll();
});

// Navigation functionality
function initializeNavigation() {
    // Mobile menu toggle
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
        navbarToggler.addEventListener('click', function() {
            navbarCollapse.classList.toggle('show');
        });
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            if (!navbarToggler.contains(e.target) && !navbarCollapse.contains(e.target)) {
                navbarCollapse.classList.remove('show');
            }
        }
    });
    
    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Close mobile menu if open
                if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                    navbarCollapse.classList.remove('show');
                }
            }
        });
    });
}

// Scroll effects
function initializeScrollEffects() {
    // Navbar background on scroll
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }
    
    // Back to top button
    createBackToTopButton();
}

// Create back to top button
function createBackToTopButton() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: none;
        z-index: 1000;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
    `;
    
    document.body.appendChild(backToTopBtn);
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = 'block';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
    
    // Scroll to top when clicked
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Hover effects
    backToTopBtn.addEventListener('mouseenter', function() {
        this.style.background = '#0056b3';
        this.style.transform = 'scale(1.1)';
    });
    
    backToTopBtn.addEventListener('mouseleave', function() {
        this.style.background = '#007bff';
        this.style.transform = 'scale(1)';
    });
}

// Animation on scroll
function initializeAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements with animation classes
    const animatedElements = document.querySelectorAll(
        '.fade-in, .slide-in-left, .slide-in-right, .slide-in-up, .zoom-in'
    );
    
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Utility functions
function initializeUtilities() {
    // Add CSS for animations
    addAnimationStyles();
    
    // Initialize tooltips if Bootstrap is available
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function(tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
    
    // Initialize popovers if Bootstrap is available
    if (typeof bootstrap !== 'undefined' && bootstrap.Popover) {
        const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
        popoverTriggerList.map(function(popoverTriggerEl) {
            return new bootstrap.Popover(popoverTriggerEl);
        });
    }
}

// Auto-scroll services cards horizontally
function initializeServicesAutoScroll() {
    const container = document.querySelector('.services .cards');
    if (!container) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed = prefersReduced ? 0.2 : 0.6; // pixels per frame

    // Duplicate children to allow seamless scrolling
    const originalChildren = Array.from(container.children);
    if (originalChildren.length === 0) return;
    originalChildren.forEach(child => container.appendChild(child.cloneNode(true)));

    let paused = false;
    let rafId;

    const step = () => {
        if (!paused) {
            container.scrollLeft += speed;
            // Reset at halfway (after original set width)
            const resetPoint = container.scrollWidth / 2;
            if (container.scrollLeft >= resetPoint) {
                container.scrollLeft = 0;
            }
        }
        rafId = requestAnimationFrame(step);
    };

    // Pause on hover and focus for accessibility
    container.addEventListener('mouseenter', () => { paused = true; });
    container.addEventListener('mouseleave', () => { paused = false; });
    container.addEventListener('focusin', () => { paused = true; });
    container.addEventListener('focusout', () => { paused = false; });

    // Adjust on resize
    window.addEventListener('resize', () => {
        // Ensure scrollLeft remains within bounds after layout changes
        const resetPoint = container.scrollWidth / 2;
        if (container.scrollLeft >= resetPoint) {
            container.scrollLeft = 0;
        }
    });

    // Manual touch/mouse drag with momentum
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // px/ms

    const getResetPoint = () => container.scrollWidth / 2;
    const wrapBounds = () => {
        const resetPoint = getResetPoint();
        while (container.scrollLeft < 0) container.scrollLeft += resetPoint;
        while (container.scrollLeft >= resetPoint) container.scrollLeft -= resetPoint;
    };

    const onTouchStart = (x) => {
        paused = true;
        isDragging = true;
        container.classList.add('dragging');
        startX = x;
        startScrollLeft = container.scrollLeft;
        lastX = x;
        lastT = performance.now();
        velocity = 0;
    };

    const onTouchMove = (x, e) => {
        if (!isDragging) return;
        const dx = x - startX;
        container.scrollLeft = startScrollLeft - dx;
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        velocity = (x - lastX) / dt; // px/ms
        lastX = x;
        lastT = now;
        wrapBounds();
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
    };

    const applyMomentum = () => {
        // Convert px/ms to px/frame (~16ms)
        let v = velocity * 16;
        const decay = 0.95;
        const min = 0.08;
        const momentumStep = () => {
            if (Math.abs(v) < min) {
                container.classList.remove('dragging');
                setTimeout(() => { paused = false; }, 500);
                return;
            }
            container.scrollLeft -= v; // continue same drag direction
            wrapBounds();
            v *= decay;
            requestAnimationFrame(momentumStep);
        };
        momentumStep();
    };

    // Touch events
    container.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        onTouchStart(e.touches[0].clientX);
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        onTouchMove(e.touches[0].clientX, e);
    }, { passive: false });

    container.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        applyMomentum();
    }, { passive: true });

    // Mouse drag fallback (desktop)
    container.addEventListener('mousedown', (e) => {
        onTouchStart(e.clientX);
        // Prevent text selection while dragging
        e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        onTouchMove(e.clientX, e);
    });

    window.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        applyMomentum();
    });

    step();
}

// Add animation styles
function addAnimationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Navbar scroll effect */
        .navbar.scrolled {
            background-color: #001E3D !important;
            background: #001E3D !important;
            backdrop-filter: blur(10px);
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        /* Animation classes */
        .fade-in {
            opacity: 0;
            transform: translateY(30px);
            transition: all 0.6s ease;
        }
        
        .fade-in.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        .slide-in-left {
            opacity: 0;
            transform: translateX(-50px);
            transition: all 0.6s ease;
        }
        
        .slide-in-left.animate-in {
            opacity: 1;
            transform: translateX(0);
        }
        
        .slide-in-right {
            opacity: 0;
            transform: translateX(50px);
            transition: all 0.6s ease;
        }
        
        .slide-in-right.animate-in {
            opacity: 1;
            transform: translateX(0);
        }
        
        .slide-in-up {
            opacity: 0;
            transform: translateY(50px);
            transition: all 0.6s ease;
        }
        
        .slide-in-up.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        .zoom-in {
            opacity: 0;
            transform: scale(0.8);
            transition: all 0.6s ease;
        }
        
        .zoom-in.animate-in {
            opacity: 1;
            transform: scale(1);
        }
        
        /* Loading spinner */
        .spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top-color: #fff;
            animation: spin 1s ease-in-out infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        /* Button hover effects */
        .btn-hover-effect {
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
        }
        
        .btn-hover-effect::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            transition: left 0.5s;
        }
        
        .btn-hover-effect:hover::before {
            left: 100%;
        }
        
        /* Card hover effects */
        .card-hover {
            transition: all 0.3s ease;
        }
        
        .card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }
        
        /* Responsive utilities */
        @media (max-width: 768px) {
            .back-to-top {
                bottom: 15px;
                right: 15px;
                width: 45px;
                height: 45px;
            }
        }
    `;
    
    document.head.appendChild(style);
}

// Utility functions for external use
window.SwiftUtils = {
    // Show loading spinner
    showLoading: function(element, text = 'Loading...') {
        if (element) {
            element.innerHTML = `<span class="spinner"></span> ${text}`;
            element.disabled = true;
        }
    },
    
    // Hide loading spinner
    hideLoading: function(element, originalText) {
        if (element) {
            element.innerHTML = originalText;
            element.disabled = false;
        }
    },
    
    // Show notification
    showNotification: function(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            min-width: 300px;
            max-width: 500px;
        `;
        
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, duration);
    },
    
    // Format date
    formatDate: function(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
    },
    
    // Validate email
    validateEmail: function(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },
    
    // Validate phone
    validatePhone: function(phone) {
        const regex = /^[\d\s\-\+\(\)]+$/;
        return regex.test(phone) && phone.replace(/\D/g, '').length >= 10;
    },
    
    // Debounce function
    debounce: function(func, wait, immediate) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    },
    
    // Throttle function
    throttle: function(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

// Initialize chatbot if available
if (typeof SwiftChatbot !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        const chatbot = new SwiftChatbot();
        chatbot.init();
    });
}