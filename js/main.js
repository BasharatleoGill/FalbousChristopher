document.addEventListener('DOMContentLoaded', () => {
    // Mobile Navigation references (kept for compatibility)
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    // Active Link Highlight - Desktop Nav
    const currentLocation = location.href;
    const menuItems = document.querySelectorAll('.nav-links a');
    menuItems.forEach(link => {
        if (link.href === currentLocation) {
            link.classList.add('active');
        }
    });

    // Active Link Highlight - Mobile Bottom Nav
    const mobileNavItems = document.querySelectorAll('.mobile-bottom-nav a');
    mobileNavItems.forEach(link => {
        // Remove all active classes first
        link.classList.remove('active');
        // Check if this link matches current page
        if (link.href === currentLocation ||
            (currentLocation.includes(link.getAttribute('href')) && link.getAttribute('href') !== '../index.html' && link.getAttribute('href') !== 'index.html')) {
            link.classList.add('active');
        }
    });

    // Special handling for index/home page
    const isHomePage = currentLocation.endsWith('index.html') ||
                       currentLocation.endsWith('/') ||
                       !currentLocation.includes('/pages/');
    if (isHomePage) {
        mobileNavItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href')?.includes('index.html')) {
                link.classList.add('active');
            }
        });
    }

    // Sticky Header
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.style.boxShadow = 'var(--shadow-md)';
        } else {
            header.style.boxShadow = 'var(--shadow-sm)';
        }
    });

    // Lazy Loading (Native + Fallback logic if needed, but modern browsers handle loading="lazy" well)
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    if ('loading' in HTMLImageElement.prototype) {
        lazyImages.forEach(img => {
            if (img.dataset.src) img.src = img.dataset.src;
        });
    } else {
        // Simple Intersection Observer fallback could be added here
        // For now relying on native support as per "Vanilla JS"
    }

    // ========================================
    // SOCIAL MEDIA SLIDER
    // ========================================

    const sliderContainer = document.getElementById('socialSlider');
    const sliderTrack = document.getElementById('sliderTrack');
    const scrollLeftBtn = document.getElementById('scrollLeft');
    const scrollRightBtn = document.getElementById('scrollRight');
    const sliderDots = document.getElementById('sliderDots');
    const sliderProgress = document.getElementById('sliderProgress');
    const touchHint = document.getElementById('touchHint');

    let slideCount = 0;
    let currentSlide = 0;

    function loadSocialPosts() {
        if (!sliderTrack) return;

        // Check if SOCIAL_POSTS data is available
        if (typeof SOCIAL_POSTS !== 'undefined') {
            slideCount = SOCIAL_POSTS.length;

            SOCIAL_POSTS.forEach((post, index) => {
                const slide = document.createElement('div');
                slide.className = 'scroll-slider-item loading';
                slide.dataset.index = index;
                slide.innerHTML = `
                    <iframe
                        src="${post.src}"
                        width="${post.width}"
                        height="${post.height}"
                        style="border:none;overflow:hidden"
                        scrolling="no"
                        frameborder="0"
                        allowfullscreen="true"
                        loading="lazy"
                        onload="this.parentElement.classList.remove('loading')"
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share">
                    </iframe>
                `;
                sliderTrack.appendChild(slide);
            });

            // Create dots
            createSliderDots();
            // Update button states
            updateSliderButtons();
            // Update progress
            updateSliderProgress();

        } else {
            console.error('Social posts data not found.');
            sliderTrack.innerHTML = `
                <div class="text-center" style="width: 100%; padding: 60px 20px;">
                    <i class="fab fa-facebook" style="font-size: 3rem; color: var(--color-text-muted); margin-bottom: 16px;"></i>
                    <p style="color: var(--color-text-muted);">Unable to load social feed.</p>
                    <a href="https://www.facebook.com/falbous.christopher" target="_blank" rel="noopener" class="btn btn-primary" style="margin-top: 16px;">
                        Visit Facebook Page
                    </a>
                </div>
            `;
        }
    }

    function createSliderDots() {
        if (!sliderDots || slideCount === 0) return;

        sliderDots.innerHTML = '';
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('button');
            dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            dot.dataset.index = i;
            dot.addEventListener('click', () => scrollToSlide(i));
            sliderDots.appendChild(dot);
        }
    }

    function scrollToSlide(index) {
        if (!sliderContainer || !sliderTrack) return;

        const slides = sliderTrack.querySelectorAll('.scroll-slider-item');
        if (slides[index]) {
            const slideWidth = slides[index].offsetWidth;
            const gap = 24; // Match CSS gap
            const scrollPosition = index * (slideWidth + gap);
            sliderContainer.scrollTo({ left: scrollPosition, behavior: 'smooth' });
        }
    }

    function updateSliderDots() {
        if (!sliderDots) return;

        const dots = sliderDots.querySelectorAll('.slider-dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
        });
    }

    function updateSliderButtons() {
        if (!sliderContainer || !scrollLeftBtn || !scrollRightBtn) return;

        const maxScroll = sliderContainer.scrollWidth - sliderContainer.clientWidth;
        const scrollLeft = sliderContainer.scrollLeft;

        scrollLeftBtn.disabled = scrollLeft <= 10;
        scrollRightBtn.disabled = scrollLeft >= maxScroll - 10;
    }

    function updateSliderProgress() {
        if (!sliderContainer || !sliderProgress) return;

        const maxScroll = sliderContainer.scrollWidth - sliderContainer.clientWidth;
        const scrollLeft = sliderContainer.scrollLeft;
        const progress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;

        // Calculate position to show progress (progress bar moves within container)
        const progressWidth = 20; // Width of progress bar in %
        const maxTranslate = 100 - progressWidth;
        const translateX = (progress / 100) * maxTranslate;

        sliderProgress.style.transform = `translateX(${translateX * 5}%)`;
    }

    function getCurrentSlideIndex() {
        if (!sliderContainer || !sliderTrack) return 0;

        const slides = sliderTrack.querySelectorAll('.scroll-slider-item');
        const containerCenter = sliderContainer.scrollLeft + sliderContainer.clientWidth / 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        slides.forEach((slide, index) => {
            const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
            const distance = Math.abs(containerCenter - slideCenter);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        return closestIndex;
    }

    // Load posts if slider exists
    if (sliderTrack) {
        loadSocialPosts();
    }

    // Slider navigation
    if (sliderContainer) {
        const scrollAmount = 440; // Slightly larger than card width

        if (scrollLeftBtn) {
            scrollLeftBtn.addEventListener('click', () => {
                sliderContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            });
        }

        if (scrollRightBtn) {
            scrollRightBtn.addEventListener('click', () => {
                sliderContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            });
        }

        // Handle scroll events
        let scrollTimeout;
        sliderContainer.addEventListener('scroll', () => {
            updateSliderButtons();
            updateSliderProgress();

            // Debounce dot update
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                currentSlide = getCurrentSlideIndex();
                updateSliderDots();
            }, 100);
        });

        // Hide touch hint after first interaction
        if (touchHint) {
            const hideHint = () => {
                touchHint.style.display = 'none';
                sliderContainer.removeEventListener('scroll', hideHint);
                sliderContainer.removeEventListener('touchstart', hideHint);
            };
            sliderContainer.addEventListener('scroll', hideHint, { once: true });
            sliderContainer.addEventListener('touchstart', hideHint, { once: true });

            // Auto-hide after animation completes
            setTimeout(() => {
                if (touchHint) touchHint.style.display = 'none';
            }, 4000);
        }

        // Keyboard navigation
        sliderContainer.setAttribute('tabindex', '0');
        sliderContainer.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                sliderContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                sliderContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        });
    }

    // Back to Top Button
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Newsletter Form Handling
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const submitBtn = newsletterForm.querySelector('button');
            const originalText = submitBtn.textContent;

            // Show loading state
            submitBtn.textContent = 'Subscribing...';
            submitBtn.disabled = true;

            // Simulate subscription (replace with actual API call)
            setTimeout(() => {
                alert('Thank you for subscribing! You will receive updates at: ' + emailInput.value);
                emailInput.value = '';
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1000);
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId !== '#') {
                e.preventDefault();
                const target = document.querySelector(targetId);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Detect touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // ========================================
    // SCROLL REVEAL ANIMATIONS
    // ========================================

    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const revealPoint = 150;

        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;

            if (elementTop < windowHeight - revealPoint) {
                element.classList.add('active');
            }
        });
    };

    // Initial check
    revealOnScroll();

    // Throttled scroll event
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        if (scrollTimeout) return;
        scrollTimeout = setTimeout(() => {
            revealOnScroll();
            scrollTimeout = null;
        }, 15);
    });

    // ========================================
    // ANIMATED COUNTER FOR STATISTICS
    // ========================================

    const animateCounter = (element, target, duration = 2000) => {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                element.textContent = Math.floor(current) + (element.dataset.suffix || '');
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target + (element.dataset.suffix || '');
            }
        };

        updateCounter();
    };

    const statNumbers = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    const animateStats = () => {
        if (statsAnimated) return;

        const statsSection = document.querySelector('.stats-section');
        if (!statsSection) return;

        const sectionTop = statsSection.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        if (sectionTop < windowHeight - 100) {
            statsAnimated = true;
            statNumbers.forEach(stat => {
                const text = stat.textContent;
                const hasPlus = text.includes('+');
                const hasK = text.includes('K');
                const hasPercent = text.includes('%');

                let numericValue = parseInt(text.replace(/[^0-9]/g, ''));

                if (hasK) {
                    stat.dataset.suffix = 'K+';
                } else if (hasPlus) {
                    stat.dataset.suffix = '+';
                } else if (hasPercent) {
                    stat.dataset.suffix = '%';
                } else {
                    stat.dataset.suffix = '';
                }

                animateCounter(stat, numericValue, 2000);
            });
        }
    };

    window.addEventListener('scroll', animateStats);
    animateStats(); // Initial check

    // ========================================
    // SCROLL PROGRESS INDICATOR
    // ========================================

    const createScrollProgress = () => {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        document.body.prepend(progressBar);

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / docHeight) * 100;
            progressBar.style.width = scrollPercent + '%';
        });
    };

    createScrollProgress();

    // ========================================
    // PARALLAX EFFECT FOR QUOTE SECTION (Desktop only)
    // ========================================

    const quoteSection = document.querySelector('.quote-section');
    if (quoteSection && !isTouchDevice && window.innerWidth > 991) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            const sectionTop = quoteSection.offsetTop;
            const sectionHeight = quoteSection.offsetHeight;

            if (scrolled > sectionTop - window.innerHeight && scrolled < sectionTop + sectionHeight) {
                const parallaxValue = (scrolled - sectionTop + window.innerHeight) * 0.3;
                quoteSection.style.backgroundPositionY = parallaxValue + 'px';
            }
        });
    }

    // ========================================
    // HANDLE WINDOW RESIZE
    // ========================================

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Close mobile menu on resize to desktop
            if (window.innerWidth > 991 && navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        }, 150);
    });

    // 3D tilt effect removed for cleaner, more professional appearance

    // Magnetic button effect removed for cleaner interaction

    // ========================================
    // TEXT TYPING EFFECT (Optional for Hero)
    // ========================================

    const typeWriter = (element, text, speed = 50) => {
        let i = 0;
        element.textContent = '';

        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        };

        type();
    };

    // ========================================
    // INTERSECTION OBSERVER FOR LAZY ANIMATIONS
    // ========================================

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const animationObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');

                // Add stagger animation to children
                const children = entry.target.querySelectorAll('.card, .timeline-item, .fact-item, .gallery-item');
                children.forEach((child, index) => {
                    child.style.transitionDelay = `${index * 0.1}s`;
                    child.classList.add('fade-in');
                });
            }
        });
    }, observerOptions);

    // Observe sections
    document.querySelectorAll('section').forEach(section => {
        animationObserver.observe(section);
    });

    // ========================================
    // SMOOTH HEADER TRANSFORM ON SCROLL (Desktop only)
    // ========================================

    let lastScrollY = window.scrollY;

    if (!isTouchDevice && window.innerWidth > 991) {
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                // Scrolling down
                header.style.transform = 'translateY(-100%)';
            } else {
                // Scrolling up
                header.style.transform = 'translateY(0)';
            }

            lastScrollY = currentScrollY;
        });

        // Add transition to header
        header.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
    }

    // ========================================
    // PREVENT BODY SCROLL WHEN MOBILE MENU OPEN
    // ========================================

    const updateBodyScroll = () => {
        if (navLinks && navLinks.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };

    // Watch for mobile menu changes
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            setTimeout(updateBodyScroll, 10);
        });
    }
});
