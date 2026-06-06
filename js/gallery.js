// js/gallery.js - Image Gallery Lightbox interactions, keyboard, and touch swipe controls

export function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems.length === 0) return;

    // Build the image sources array from the HTML elements
    const imagesData = Array.from(galleryItems).map(item => ({
        src: item.getAttribute('data-src') || '',
        caption: item.getAttribute('data-caption') || ''
    }));

    let currentIdx = 0;

    // Open lightbox when a gallery item is clicked
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            currentIdx = index;
            openLightbox(currentIdx, imagesData);
        });
    });
}

function openLightbox(index, imagesData) {
    let lightbox = document.getElementById('gallery-lightbox');
    if (!lightbox) {
        lightbox = createLightbox();
        document.body.appendChild(lightbox);
        setupLightboxEvents(lightbox, imagesData, () => currentIdx, (idx) => currentIdx = idx);
    }

    updateLightboxContent(lightbox, index, imagesData);

    // Fade-in transition
    setTimeout(() => {
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock scrolling
    }, 50);
}

function createLightbox() {
    const lightbox = document.createElement('div');
    lightbox.id = 'gallery-lightbox';
    lightbox.className = 'modal-overlay fixed inset-0 z-[100] flex flex-col justify-between p-4 bg-black/95 backdrop-blur-md';
    
    lightbox.innerHTML = `
        <!-- Top bar (Close & Counter) -->
        <div class="w-full flex justify-between items-center text-white p-2 md:p-4 z-20">
            <span id="lightbox-counter" class="text-xs font-semibold uppercase tracking-widest text-white/60">1 of 6</span>
            <button id="close-lightbox" class="text-white hover:text-gold transition-colors p-2" aria-label="Close Lightbox">
                <i data-lucide="x" class="h-6 w-6"></i>
            </button>
        </div>

        <!-- Main Display (Arrows & Image) -->
        <div class="flex-1 flex items-center justify-between relative max-w-5xl w-full mx-auto p-2">
            <!-- Left Arrow -->
            <button id="prev-lightbox" class="text-white hover:text-gold transition-colors p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 z-20 hidden md:block hover-lift" aria-label="Previous Image">
                <i data-lucide="chevron-left" class="h-6 w-6"></i>
            </button>

            <!-- Image wrapper -->
            <div class="flex-1 flex flex-col items-center justify-center p-2 select-none h-full max-h-[70vh]">
                <img id="lightbox-image" src="" alt="" class="lightbox-img max-w-full max-h-full object-contain rounded-xl shadow-2xl border border-white/5">
            </div>

            <!-- Right Arrow -->
            <button id="next-lightbox" class="text-white hover:text-gold transition-colors p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 z-20 hidden md:block hover-lift" aria-label="Next Image">
                <i data-lucide="chevron-right" class="h-6 w-6"></i>
            </button>
        </div>

        <!-- Bottom bar (Caption) -->
        <div class="w-full text-center text-white p-4 md:p-6 z-20">
            <h4 id="lightbox-caption" class="text-md md:text-lg font-bold font-display uppercase tracking-wide text-gold"></h4>
        </div>
    `;
    return lightbox;
}

function updateLightboxContent(lightbox, index, imagesData) {
    const imgEl = lightbox.querySelector('#lightbox-image');
    const counterEl = lightbox.querySelector('#lightbox-counter');
    const captionEl = lightbox.querySelector('#lightbox-caption');

    if (imgEl && counterEl && captionEl) {
        // Pre-load image
        imgEl.style.opacity = '0';
        imgEl.style.transform = 'scale(0.95)';
        
        imgEl.src = imagesData[index].src;
        imgEl.alt = imagesData[index].caption;
        counterEl.textContent = `${index + 1} of ${imagesData.length}`;
        captionEl.textContent = imagesData[index].caption;

        imgEl.onload = () => {
            imgEl.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            imgEl.style.opacity = '1';
            imgEl.style.transform = 'scale(1)';
        };
    }
}

function setupLightboxEvents(lightbox, imagesData, getIdx, setIdx) {
    const closeBtn = lightbox.querySelector('#close-lightbox');
    const prevBtn = lightbox.querySelector('#prev-lightbox');
    const nextBtn = lightbox.querySelector('#next-lightbox');

    const handleNext = () => {
        let idx = getIdx();
        idx = (idx + 1) % imagesData.length;
        setIdx(idx);
        updateLightboxContent(lightbox, idx, imagesData);
    };

    const handlePrev = () => {
        let idx = getIdx();
        idx = (idx - 1 + imagesData.length) % imagesData.length;
        setIdx(idx);
        updateLightboxContent(lightbox, idx, imagesData);
    };

    const handleClose = () => {
        lightbox.classList.remove('active');
        setTimeout(() => {
            lightbox.remove();
            document.body.style.overflow = ''; // Release scroll lock
        }, 400);
    };

    // Click events
    if (closeBtn) closeBtn.addEventListener('click', handleClose);
    if (prevBtn) prevBtn.addEventListener('click', handlePrev);
    if (nextBtn) nextBtn.addEventListener('click', handleNext);

    // Close on overlay clicking (outside image)
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.id === 'gallery-lightbox' || e.target.closest('.flex-1') && !e.target.closest('#lightbox-image') && !e.target.closest('button')) {
            handleClose();
        }
    });

    // Keyboard events
    const handleKeyDown = (e) => {
        if (e.key === 'ArrowRight') {
            handleNext();
        } else if (e.key === 'ArrowLeft') {
            handlePrev();
        } else if (e.key === 'Escape') {
            handleClose();
        }
    };
    document.addEventListener('keydown', handleKeyDown);

    // Touch swipe events
    let startX = 0;
    let endX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].screenX;
        const threshold = 55;
        if (startX - endX > threshold) {
            handleNext(); // Swipe left -> next image
        } else if (endX - startX > threshold) {
            handlePrev(); // Swipe right -> prev image
        }
    }, { passive: true });

    // Clean up event listener when element is removed
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.removedNodes.forEach((node) => {
                if (node.id === 'gallery-lightbox') {
                    document.removeEventListener('keydown', handleKeyDown);
                    observer.disconnect();
                }
            });
        });
    });
    observer.observe(document.body, { childList: true });

    // Trigger Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons({
            attrs: { class: 'lucide' },
            nameAttr: 'data-lucide',
            nodeList: lightbox.querySelectorAll('[data-lucide]')
        });
    }
}
