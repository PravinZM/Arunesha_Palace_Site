// js/animations.js - AOS animations, custom branded preloader fade, and premium button ripples

export function initAnimations() {
    // 1. Branded Preloader
    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloader-bar');
    
    if (preloader) {
        // Fill loading bar slightly
        if (preloaderBar) {
            setTimeout(() => {
                preloaderBar.style.width = '100%';
            }, 150);
        }

        // Add event listener for complete load
        const removePreloader = () => {
            if (!preloader.classList.contains('fade-out')) {
                preloader.classList.add('fade-out');
                setTimeout(() => {
                    preloader.remove();
                }, 850); // matching style.css transition
            }
        };

        window.addEventListener('load', removePreloader);

        // Safety fallback: auto-clear after 2.5s
        setTimeout(removePreloader, 2500);
    }

    // 2. AOS Scroll Animations (Mobile Optimized)
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            mirror: false,
            offset: 80
        });
    }

    // 3. Button Ripple interactions
    setupRipples();
}

function setupRipples() {
    const rippleButtons = document.querySelectorAll('.ripple-btn, #check-availability-btn, #submit-inquiry-btn, #newsletter-form button');
    rippleButtons.forEach(btn => {
        btn.addEventListener('mousedown', function(e) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            
            ripple.style.width = ripple.style.height = `${size}px`;
            
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}
