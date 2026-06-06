// js/slider.js - Testimonials slider, rooms and destinations carousels with touch/swipe & drag support

export function initSliders() {
    initTestimonialSlider();
    initHorizontalSlider('rooms-slider-container', 'next-rooms', 'prev-rooms');
    initHorizontalSlider('destinations-slider-container', 'next-destinations', 'prev-destinations');
}

// 1. Testimonial Slider implementation
function initTestimonialSlider() {
    const reviewSlides = document.querySelectorAll('.review-slide');
    const reviewDots = document.querySelectorAll('.review-dot');
    const prevReviewBtn = document.getElementById('prev-review');
    const nextReviewBtn = document.getElementById('next-review');
    const reviewCard = document.querySelector('.review-slide').closest('.bg-luxurybg');
    
    if (reviewSlides.length === 0) return;

    let currentReview = 0;
    let autoSlideInterval = null;

    const showReview = (index) => {
        reviewSlides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (reviewDots[i]) {
                reviewDots[i].classList.remove('active-dot');
            }
        });
        
        reviewSlides[index].classList.add('active');
        if (reviewDots[index]) {
            reviewDots[index].classList.add('active-dot');
        }
        currentReview = index;
    };

    const nextReview = () => {
        const nextIdx = (currentReview + 1) % reviewSlides.length;
        showReview(nextIdx);
    };

    const prevReview = () => {
        const prevIdx = (currentReview - 1 + reviewSlides.length) % reviewSlides.length;
        showReview(prevIdx);
    };

    // Auto-slide triggers every 5 seconds
    const startAutoSlide = () => {
        stopAutoSlide();
        autoSlideInterval = setInterval(nextReview, 5000);
    };

    const stopAutoSlide = () => {
        if (autoSlideInterval) {
            clearInterval(autoSlideInterval);
            autoSlideInterval = null;
        }
    };

    // Setup button event listeners
    if (prevReviewBtn) {
        prevReviewBtn.addEventListener('click', () => {
            prevReview();
            startAutoSlide(); // reset timer
        });
    }

    if (nextReviewBtn) {
        nextReviewBtn.addEventListener('click', () => {
            nextReview();
            startAutoSlide(); // reset timer
        });
    }

    // Setup dots click
    reviewDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showReview(index);
            startAutoSlide(); // reset timer
        });
    });

    // Pause on hover
    if (reviewCard) {
        reviewCard.addEventListener('mouseenter', stopAutoSlide);
        reviewCard.addEventListener('mouseleave', startAutoSlide);

        // Mobile Touch Swipe support
        let startX = 0;
        let endX = 0;

        reviewCard.addEventListener('touchstart', (e) => {
            startX = e.changedTouches[0].screenX;
        }, { passive: true });

        reviewCard.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].screenX;
            const threshold = 50;
            if (startX - endX > threshold) {
                nextReview();
                startAutoSlide();
            } else if (endX - startX > threshold) {
                prevReview();
                startAutoSlide();
            }
        }, { passive: true });
    }

    // Initialize auto-slide
    startAutoSlide();
}

// 2. Horizontal sliders (Rooms and Destinations)
function initHorizontalSlider(containerId, nextBtnId, prevBtnId) {
    const container = document.getElementById(containerId);
    const nextBtn = document.getElementById(nextBtnId);
    const prevBtn = document.getElementById(prevBtnId);

    if (!container) return;

    // Next button click (infinite loop enabled)
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            // Find scroll step size based on first card width
            const firstCard = container.querySelector(':scope > div');
            const step = firstCard ? firstCard.clientWidth + 24 : container.clientWidth * 0.75;
            
            const isEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 15;
            if (isEnd) {
                // Infinite loop back to start
                container.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                container.scrollBy({ left: step, behavior: 'smooth' });
            }
        });
    }

    // Prev button click
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const firstCard = container.querySelector(':scope > div');
            const step = firstCard ? firstCard.clientWidth + 24 : container.clientWidth * 0.75;
            
            const isStart = container.scrollLeft <= 15;
            if (isStart) {
                // Infinite loop to end
                container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
            } else {
                container.scrollBy({ left: -step, behavior: 'smooth' });
            }
        });
    }

    // Touch and Drag-to-Scroll support on desktop
    let isDown = false;
    let startX;
    let scrollLeft;

    container.classList.add('carousel-drag');

    container.addEventListener('mousedown', (e) => {
        isDown = true;
        container.classList.remove('carousel-drag');
        container.classList.add('cursor-grabbing');
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
        container.style.scrollSnapType = 'none';
        container.style.scrollBehavior = 'auto';
    });

    container.addEventListener('mouseleave', () => {
        if (!isDown) return;
        isDown = false;
        container.classList.remove('cursor-grabbing');
        container.classList.add('carousel-drag');
        container.style.scrollSnapType = 'x mandatory';
        container.style.scrollBehavior = 'smooth';
    });

    container.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        container.classList.remove('cursor-grabbing');
        container.classList.add('carousel-drag');
        container.style.scrollSnapType = 'x mandatory';
        container.style.scrollBehavior = 'smooth';
    });

    container.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 1.5;
        container.scrollLeft = scrollLeft - walk;
    });
}
