// js/navbar.js - Navbar interactions, active highlights, mobile menu toggling

export function initNavbar() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIconOpen = document.getElementById('menu-icon-open');
    const menuIconClose = document.getElementById('menu-icon-close');

    // 1. Sticky Navbar Scroll Effect
    const handleScroll = () => {
        if (!navbar) return;
        if (window.scrollY > 50) {
            navbar.classList.add('nav-scrolled');
        } else {
            navbar.classList.remove('nav-scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call based on scroll position

    // 2. Mobile Menu Toggling with Scroll Lock & Animations
    if (mobileMenuBtn && mobileMenu) {
        const toggleMenu = (open) => {
            if (open) {
                mobileMenu.classList.remove('hidden');
                mobileMenu.classList.add('flex');
                menuIconOpen.classList.add('hidden');
                menuIconClose.classList.remove('hidden');
                document.body.style.overflow = 'hidden'; // Scroll lock when open
            } else {
                mobileMenu.classList.add('hidden');
                mobileMenu.classList.remove('flex');
                menuIconOpen.classList.remove('hidden');
                menuIconClose.classList.add('hidden');
                document.body.style.overflow = ''; // Release scroll lock
            }
        };

        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !mobileMenu.classList.contains('hidden');
            toggleMenu(!isOpen);
        });

        // Close mobile menu on clicking links
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu(false);
            });
        });

        // Close on click outside mobile menu
        document.addEventListener('click', (e) => {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                toggleMenu(false);
            }
        });
    }

    // 3. Smooth Scroll Navigation with offset for sticky navbar
    const navLinks = document.querySelectorAll('.nav-link, #mobile-menu a, a[href^="#"]');
    navLinks.forEach(link => {
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#') && targetId !== '#') {
            link.addEventListener('click', (e) => {
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    const navHeight = navbar ? navbar.offsetHeight : 80;
                    const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        }
    });

    // 4. Active Navbar Highlight using IntersectionObserver
    const sections = Array.from(document.querySelectorAll('header[id], section[id], div[id], footer[id]')).filter(sec => {
        const id = sec.getAttribute('id');
        return ['home', 'rooms', 'suites', 'facilities', 'offers', 'gallery', 'about', 'contact'].includes(id);
    });

    const observerOptions = {
        root: null,
        rootMargin: '-15% 0px -55% 0px', // Custom viewport window for active item
        threshold: 0
    };

    const observerCallback = (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                // Update desktop nav active class
                const desktopLinks = document.querySelectorAll('.lg\\:flex .nav-link');
                desktopLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                // Update mobile active class
                if (mobileMenu) {
                    const mobileLinks = mobileMenu.querySelectorAll('a');
                    mobileLinks.forEach(link => {
                        const href = link.getAttribute('href');
                        if (href === `#${activeId}`) {
                            link.classList.add('text-gold');
                        } else {
                            link.classList.remove('text-gold');
                        }
                    });
                }
            }
        });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach(sec => observer.observe(sec));
}
