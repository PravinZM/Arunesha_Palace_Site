// script.js - Arunesha Palace Luxury Hotel Entry Point

import { initNavbar } from './js/navbar.js';
import { initBooking } from './js/booking.js';
import { initSliders } from './js/slider.js';
import { initGallery } from './js/gallery.js';
import { initValidation } from './js/validation.js';
import { initAnimations } from './js/animations.js';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Initialize all modular behaviors
    initAnimations(); // Preloader & AOS scroll reveals
    initNavbar();     // Mobile slide-drawer, sticky colors, smooth offset anchors
    initBooking();    // Guest dropdown counters, checkin/checkout date restrictions
    initSliders();    // Guest review testimonials slider, rooms and destinations carousels
    initGallery();    // Photo grids lightbox modal
    initValidation(); // Newsletter inline format validation

    // Wishlist Heart Hover/Click toggles
    initWishlistHearts();

    // Cinematic Video Tour Modal
    initVideoModal();
});

// Setup Wishlist Heart Interactions
function initWishlistHearts() {
    const hearts = document.querySelectorAll('.wishlist-heart');
    hearts.forEach(heart => {
        heart.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const icon = heart.querySelector('i');
            if (icon) {
                if (icon.getAttribute('data-lucide') === 'heart' || icon.tagName.toLowerCase() === 'svg') {
                    const isRed = icon.classList.contains('text-red-500');
                    if (isRed) {
                        icon.classList.remove('text-red-500', 'fill-red-500');
                        icon.classList.add('text-white');
                    } else {
                        icon.classList.remove('text-white');
                        icon.classList.add('text-red-500', 'fill-red-500');
                    }
                }
            }
        });
    });
}

// Cinematic Tour Video Presentation Modal
function initVideoModal() {
    const watchVideoBtn = document.getElementById('watch-video-btn');
    if (watchVideoBtn) {
        watchVideoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Build dynamic glassmorphism video lightbox
            const videoModal = document.createElement('div');
            videoModal.id = 'video-modal';
            videoModal.className = 'modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md';
            
            videoModal.innerHTML = `
                <div class="modal-content relative max-w-4xl w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black">
                    <!-- Close button -->
                    <button id="close-video-modal" class="absolute top-4 right-4 text-white/70 hover:text-gold transition-colors z-20 bg-black/45 p-2 rounded-full backdrop-blur-sm" aria-label="Close Video">
                        <i data-lucide="x" class="h-5 w-5"></i>
                    </button>
                    <!-- Premium luxury resort tour video embed -->
                    <iframe class="w-full h-full" src="https://www.youtube.com/embed/5D3vFwGzNzA?autoplay=1&mute=1" title="Arunesha Palace Cinematic Tour" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>
            `;
            
            document.body.appendChild(videoModal);
            
            if (typeof lucide !== 'undefined') {
                lucide.createIcons({
                    attrs: { class: 'lucide' },
                    nameAttr: 'data-lucide',
                    nodeList: videoModal.querySelectorAll('[data-lucide]')
                });
            }

            setTimeout(() => {
                videoModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }, 50);

            const closeVideo = () => {
                videoModal.classList.remove('active');
                setTimeout(() => {
                    videoModal.remove();
                    document.body.style.overflow = '';
                }, 400);
            };

            const closeBtn = videoModal.querySelector('#close-video-modal');
            if (closeBtn) closeBtn.addEventListener('click', closeVideo);
            
            videoModal.addEventListener('click', (e) => {
                if (e.target === videoModal) closeVideo();
            });
        });
    }
}
