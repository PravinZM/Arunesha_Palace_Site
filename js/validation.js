// js/validation.js - Forms validation, booking inquiry submission, and EmailJS integrations

import { formatLocalYYYYMMDD, syncHomepageDates } from './utils.js';

// EmailJS Configuration - Replace with your actual credentials to enable real email deliveries
export const EMAILJS_CONFIG = {
    PUBLIC_KEY: 'hdPyp7rx7QQ32MLZk',       // e.g. 'user_xxxxxxxxx'
    SERVICE_ID: 'service_ik0ow69',       // e.g. 'service_xxxxxxx'
    TEMPLATE_ID: 'template_7ocfbwh'      // Template ID for Inquiry emails
};

export function initValidation() {
    // Initialize EmailJS from config if loaded
    const publicKey = window.EMAILJS_PUBLIC_KEY || EMAILJS_CONFIG.PUBLIC_KEY;
    if (window.emailjs && publicKey && !publicKey.includes('YOUR_')) {
        window.emailjs.init({
            publicKey: publicKey
        });
    }

    // 1. Newsletter Form validation
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            validateNewsletter(newsletterForm);
        });
    }

    // ESC key support to close open modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const bookingModal = document.getElementById('booking-modal');
            if (bookingModal && bookingModal.classList.contains('active')) {
                closeBookingModal(bookingModal);
            }
            const notificationModal = document.getElementById('notification-modal');
            if (notificationModal && notificationModal.classList.contains('active')) {
                notificationModal.classList.remove('active');
                setTimeout(() => {
                    notificationModal.classList.add('hidden');
                    document.body.style.overflow = '';
                }, 400);
            }
        }
    });
}

// Newsletter Form Validation
function validateNewsletter(form) {
    const emailInput = form.querySelector('input[type="email"]');
    if (!emailInput) return;

    // Clear previous errors
    const existingError = form.parentElement.querySelector('.newsletter-error');
    if (existingError) existingError.remove();

    const email = emailInput.value.trim();
    if (!email) {
        showNewsletterFeedback(form, 'Please enter your email', false);
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNewsletterFeedback(form, 'Please enter a valid email format', false);
        return;
    }

    // Success State
    showNewsletterFeedback(form, 'Successfully subscribed to royalty offers!', true);
    emailInput.value = '';
}

function showNewsletterFeedback(form, message, isSuccess) {
    const feedback = document.createElement('div');
    feedback.className = `newsletter-error text-xs mt-2 font-semibold ${isSuccess ? 'text-gold' : 'text-red-500'} animate-fade-in-up`;
    feedback.textContent = message;
    form.parentElement.appendChild(feedback);

    // Fade out after 4 seconds
    setTimeout(() => {
        feedback.style.transition = 'opacity 0.5s ease';
        feedback.style.opacity = '0';
        setTimeout(() => feedback.remove(), 500);
    }, 4000);
}

// Global modal state variables
let activeInquiryData = null;

// Helper to format check-in/check-out displays in the modal
function updateModalDateText(type) {
    const dateInput = document.getElementById(`modal-${type}-date`);
    const displayVal = document.getElementById(`modal-${type}-display-val`);
    const displayDay = document.getElementById(`modal-${type}-display-day`);
    
    if (dateInput && displayVal && displayDay && dateInput.value) {
        const dateValue = new Date(dateInput.value);
        if (!isNaN(dateValue.getTime())) {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            
            const dayName = days[dateValue.getDay()];
            const monthName = months[dateValue.getMonth()];
            const dateNum = dateValue.getDate();
            const yearNum = dateValue.getFullYear();
            
            displayVal.textContent = `${dateNum} ${monthName} ${yearNum}`;
            displayDay.textContent = dayName;
        }
    }
}

// Opens the Booking Inquiry Modal
export function openBookingModal(data) {
    activeInquiryData = data;
    
    // Check if modal already exists
    let modal = document.getElementById('booking-modal');
    if (!modal) {
        modal = createBookingModal();
        document.body.appendChild(modal);
        setupModalEvents(modal);
    }
    
    // Pre-fill values
    document.getElementById('modal-guests-preview').textContent = data.guests;
    
    const modalCheckIn = document.getElementById('modal-check-in-date');
    const modalCheckOut = document.getElementById('modal-check-out-date');
    
    const todayLocal = new Date();
    todayLocal.setHours(0, 0, 0, 0);
    const todayStr = formatLocalYYYYMMDD(todayLocal);

    if (modalCheckIn) {
        modalCheckIn.setAttribute('min', todayStr);
        modalCheckIn.value = data.checkIn || todayStr;
        updateModalDateText('check-in');
    }

    if (modalCheckOut) {
        const checkInDate = modalCheckIn && modalCheckIn.value ? new Date(modalCheckIn.value) : todayLocal;
        checkInDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(checkInDate);
        nextDay.setDate(checkInDate.getDate() + 1);
        const checkOutMin = formatLocalYYYYMMDD(nextDay);
        
        modalCheckOut.setAttribute('min', checkOutMin);
        modalCheckOut.value = data.checkOut || checkOutMin;
        updateModalDateText('check-out');
    }
    
    const roomSelect = document.getElementById('modal-room-type');
    if (roomSelect) {
        if (data.roomType) {
            // Set value if exact match (e.g. Deluxe Room, Executive Suite, Premium Suite)
            let matched = false;
            for (let option of roomSelect.options) {
                if (option.value === data.roomType) {
                    option.selected = true;
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                roomSelect.selectedIndex = 0;
            }
        } else {
            roomSelect.selectedIndex = 0; // default placeholder
        }
    }
    
    // Clear any previous error outlines inside the modal
    clearModalErrors();

    // Trigger Lucide icons inside modal if needed
    if (typeof lucide !== 'undefined') {
        lucide.createIcons({
            attrs: {
                class: 'lucide'
            },
            nameAttr: 'data-lucide',
            nodeList: modal.querySelectorAll('[data-lucide]')
        });
    }

    // Show modal by removing hidden
    modal.classList.remove('hidden');

    // Toggle active state for smooth zoom-in transition
    setTimeout(() => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock body scroll

        // Focus first empty input field
        const inputs = [
            document.getElementById('guest-name'),
            document.getElementById('guest-email'),
            document.getElementById('guest-phone'),
            document.getElementById('modal-room-type'),
            document.getElementById('guest-address')
        ];
        for (const input of inputs) {
            if (input && (!input.value || input.value === "")) {
                input.focus();
                break;
            }
        }
    }, 50);
}

function createBookingModal() {
    const modal = document.createElement('div');
    modal.id = 'booking-modal';
    modal.className = 'modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md hidden';
    
    modal.innerHTML = `
        <div class="modal-content glass-card max-w-xl w-full rounded-2xl p-6 md:p-8 relative text-purple-dark max-h-[90vh] overflow-y-auto">
            <!-- Close Button -->
            <button id="close-booking-modal" class="absolute top-4 right-4 text-purple-dark/50 hover:text-gold transition-colors p-1" aria-label="Close Modal">
                <i data-lucide="x" class="h-6 w-6"></i>
            </button>
            
            <h3 class="text-2xl md:text-3xl font-bold font-display mb-1 text-purple-dark text-center">BOOKING INQUIRY</h3>
            <p class="text-xs text-dark-muted text-center mb-6">Complete your royal stay request details below</p>
            
            <form id="booking-inquiry-form" class="space-y-4">
                <!-- Selected details preview & date pickers -->
                <div class="bg-purple/5 p-4 rounded-xl border border-purple/10 mb-4 space-y-4">
                    <!-- Dates selector grid -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Check-In Date field -->
                        <div class="relative flex items-center p-3 border border-purple/15 rounded-xl hover:border-purple/35 bg-white/70 transition-all cursor-pointer luxury-date-wrapper" id="modal-check-in-wrapper">
                            <!-- Visual hidden input -->
                            <input type="date" id="modal-check-in-date" name="check_in_date" class="absolute inset-0 opacity-0 cursor-pointer z-10">
                            <div class="bg-purple/10 p-2.5 rounded-full text-purple mr-4">
                                <i data-lucide="calendar" class="h-5 w-5"></i>
                            </div>
                            <div class="flex-1 select-none">
                                <span class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-0.5">Check-In</span>
                                <span id="modal-check-in-display-val" class="block font-bold text-sm text-purple-dark"></span>
                                <span id="modal-check-in-display-day" class="block text-[10px] text-dark/60 font-semibold"></span>
                            </div>
                        </div>

                        <!-- Check-Out Date field -->
                        <div class="relative flex items-center p-3 border border-purple/15 rounded-xl hover:border-purple/35 bg-white/70 transition-all cursor-pointer luxury-date-wrapper" id="modal-check-out-wrapper">
                            <!-- Visual hidden input -->
                            <input type="date" id="modal-check-out-date" name="check_out_date" class="absolute inset-0 opacity-0 cursor-pointer z-10">
                            <div class="bg-purple/10 p-2.5 rounded-full text-purple mr-4">
                                <i data-lucide="calendar" class="h-5 w-5"></i>
                            </div>
                            <div class="flex-1 select-none">
                                <span class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-0.5">Check-Out</span>
                                <span id="modal-check-out-display-val" class="block font-bold text-sm text-purple-dark"></span>
                                <span id="modal-check-out-display-day" class="block text-[10px] text-dark/60 font-semibold"></span>
                            </div>
                        </div>
                    </div>

                    <!-- Guests configuration -->
                    <div class="flex justify-between items-center text-xs">
                        <div>
                            <span class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-0.5">Guests Configuration</span>
                            <span id="modal-guests-preview" class="font-bold text-purple-dark"></span>
                        </div>
                    </div>
                </div>

                <!-- Customer Name & Email -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="relative">
                        <label class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-1">Full Name</label>
                        <input type="text" id="guest-name" name="guest_name" placeholder="John Doe" class="w-full px-4 py-2.5 rounded-xl border border-purple/20 bg-white/70 text-sm luxury-input" required>
                    </div>
                    <div class="relative">
                        <label class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-1">Email Address</label>
                        <input type="email" id="guest-email" name="guest_email" placeholder="john@example.com" class="w-full px-4 py-2.5 rounded-xl border border-purple/20 bg-white/70 text-sm luxury-input" required>
                    </div>
                </div>

                <!-- Phone Number & Room Type -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="relative">
                        <label class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-1">Phone Number</label>
                        <input type="tel" id="guest-phone" name="guest_phone" placeholder="+91 75983 26000" class="w-full px-4 py-2.5 rounded-xl border border-purple/20 bg-white/70 text-sm luxury-input" required>
                    </div>
                    <div class="relative">
                        <label class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-1">Room / Suite Type</label>
                        <select id="modal-room-type" name="room_type" class="w-full px-4 py-2.5 rounded-xl border border-purple/20 bg-white/70 text-sm luxury-input cursor-pointer" required>
                            <option value="" disabled selected>Select a room type</option>
                            <option value="Deluxe Room">Deluxe Room (₹3,000 / Night)</option>
                            <option value="Executive Suite">Executive Suite (₹4,500 / Night)</option>
                            <option value="Premium Suite">Premium Suite (₹6,000 / Night)</option>
                            <option value="Double Room">Double Room (₹5,000 / Night)</option>
                        </select>
                    </div>
                </div>

                <!-- Address Field -->
                <div class="relative">
                    <label class="block text-[10px] uppercase font-bold tracking-wider text-purple-dark/50 mb-1">Address</label>
                    <textarea id="guest-address" name="guest_address" rows="3" placeholder="Enter your address" class="w-full px-4 py-2.5 rounded-xl border border-purple/20 bg-white/70 text-sm luxury-input resize-none" required></textarea>
                </div>

                <!-- Action Button -->
                <button type="submit" id="submit-inquiry-btn" class="w-full bg-gold hover:bg-gold-hover text-purple-dark font-bold text-xs tracking-widest uppercase py-4 px-6 rounded-xl flex items-center justify-center transition-all hover-lift shadow-lg shadow-gold/15">
                    <span>SEND BOOKING INQUIRY</span>
                    <svg class="animate-spin h-4 w-4 ml-2 text-purple-dark hidden" id="submit-spinner" viewBox="0 0 24 24" fill="none">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <i data-lucide="send" class="h-4 w-4 ml-2" id="submit-icon"></i>
                </button>
            </form>
        </div>
    `;
    return modal;
}

function setupModalEvents(modal) {
    const closeBtn = modal.querySelector('#close-booking-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => closeBookingModal(modal));
    }
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeBookingModal(modal);
        }
    });

    const modalCheckIn = modal.querySelector('#modal-check-in-date');
    const modalCheckOut = modal.querySelector('#modal-check-out-date');
    const checkInWrapper = modal.querySelector('#modal-check-in-wrapper');
    const checkOutWrapper = modal.querySelector('#modal-check-out-wrapper');

    // Show date picker triggers for wrappers inside modal
    if (checkInWrapper && modalCheckIn) {
        checkInWrapper.addEventListener('click', (e) => {
            if (e.target !== modalCheckIn) {
                try {
                    modalCheckIn.showPicker();
                } catch (err) {
                    modalCheckIn.focus();
                }
            }
        });
    }

    if (checkOutWrapper && modalCheckOut) {
        checkOutWrapper.addEventListener('click', (e) => {
            if (e.target !== modalCheckOut) {
                try {
                    modalCheckOut.showPicker();
                } catch (err) {
                    modalCheckOut.focus();
                }
            }
        });
    }

    // Dynamic constraints and synchronization between modal and homepage inputs
    if (modalCheckIn && modalCheckOut) {
        modalCheckIn.addEventListener('change', () => {
            if (modalCheckIn.value) {
                const checkInDate = new Date(modalCheckIn.value);
                checkInDate.setHours(0, 0, 0, 0);
                const nextDay = new Date(checkInDate);
                nextDay.setDate(checkInDate.getDate() + 1);
                
                const checkOutMin = formatLocalYYYYMMDD(nextDay);
                modalCheckOut.setAttribute('min', checkOutMin);
                
                if (modalCheckOut.value) {
                    const checkOutDate = new Date(modalCheckOut.value);
                    checkOutDate.setHours(0, 0, 0, 0);
                    if (checkOutDate <= checkInDate) {
                        modalCheckOut.value = checkOutMin;
                        updateModalDateText('check-out');
                    }
                }
                updateModalDateText('check-in');
            }
            
            // Sync changes to homepage
            syncHomepageDates(modalCheckIn.value, modalCheckOut.value);
            
            // Update local memory data payload
            if (activeInquiryData) {
                activeInquiryData.checkIn = modalCheckIn.value;
                activeInquiryData.checkOut = modalCheckOut.value;
            }

            // Instantly clear date errors on edit
            clearModalInputError(modalCheckIn);
            if (modalCheckOut.value && modalCheckIn.value) {
                const inD = new Date(modalCheckIn.value);
                const outD = new Date(modalCheckOut.value);
                if (outD > inD) {
                    clearModalInputError(modalCheckOut);
                }
            }
        });

        modalCheckOut.addEventListener('change', () => {
            if (modalCheckOut.value) {
                updateModalDateText('check-out');
            }
            
            // Sync changes to homepage
            syncHomepageDates(modalCheckIn.value, modalCheckOut.value);
            
            if (activeInquiryData) {
                activeInquiryData.checkOut = modalCheckOut.value;
            }

            clearModalInputError(modalCheckOut);
        });
    }

    // Handle Form Submit and real-time input error clearing
    const form = modal.querySelector('#booking-inquiry-form');
    if (form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            // Ignore date inputs since they clear through their custom change events above
            if (input.type === 'date') return;
            
            const clearError = () => {
                clearModalInputError(input);
            };
            input.addEventListener('input', clearError);
            input.addEventListener('change', clearError);
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleInquirySubmit(form, modal);
        });
    }
}

function closeBookingModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Release body scroll
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 400); // 400ms matches style.css transition timing
}

function clearModalInputError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove('input-error');
    const wrapper = inputEl.closest('.relative');
    if (wrapper) {
        const errorMsg = wrapper.querySelector('.error-msg');
        if (errorMsg) errorMsg.remove();
    }
}

function handleInquirySubmit(form, modal) {
    clearModalErrors();

    const nameInput = form.querySelector('#guest-name');
    const emailInput = form.querySelector('#guest-email');
    const phoneInput = form.querySelector('#guest-phone');
    const roomSelect = form.querySelector('#modal-room-type');
    const addressInput = form.querySelector('#guest-address');
    const modalCheckIn = form.querySelector('#modal-check-in-date');
    const modalCheckOut = form.querySelector('#modal-check-out-date');

    let isValid = true;

    // Full Name
    if (!nameInput.value.trim()) {
        showModalInputError(nameInput, 'Full Name is required');
        isValid = false;
    }

    // Email
    if (!emailInput.value.trim()) {
        showModalInputError(emailInput, 'Email Address is required');
        isValid = false;
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            showModalInputError(emailInput, 'Please enter a valid email address');
            isValid = false;
        }
    }

    // Phone number
    if (!phoneInput.value.trim()) {
        showModalInputError(phoneInput, 'Phone Number is required');
        isValid = false;
    } else {
        const phoneRegex = /^\+?[0-9\s\-()]{10,20}$/;
        if (!phoneRegex.test(phoneInput.value.trim())) {
            showModalInputError(phoneInput, 'Please enter a valid phone number (min 10 digits)');
            isValid = false;
        }
    }

    // Address
    if (!addressInput.value.trim()) {
        showModalInputError(addressInput, 'Address is required');
        isValid = false;
    }

    // Room type
    if (!roomSelect.value) {
        showModalInputError(roomSelect, 'Please select a room type');
        isValid = false;
    }

    // Modal Check-In Date
    if (!modalCheckIn || !modalCheckIn.value) {
        showModalInputError(modalCheckIn, 'Check-in date is required');
        isValid = false;
    }

    // Modal Check-Out Date
    if (!modalCheckOut || !modalCheckOut.value) {
        showModalInputError(modalCheckOut, 'Check-out date is required');
        isValid = false;
    }

    // Dates validations
    if (modalCheckIn && modalCheckIn.value && modalCheckOut && modalCheckOut.value) {
        const inDate = new Date(modalCheckIn.value);
        inDate.setHours(0, 0, 0, 0);
        const outDate = new Date(modalCheckOut.value);
        outDate.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (inDate < today) {
            showModalInputError(modalCheckIn, 'Please enter a valid check-in date');
            isValid = false;
        }
        if (outDate <= inDate) {
            showModalInputError(modalCheckOut, 'Check-out must be after check-in');
            isValid = false;
        }
    }

    if (!isValid) return;

    // Start loading state
    const submitBtn = form.querySelector('#submit-inquiry-btn');
    const spinner = form.querySelector('#submit-spinner');
    const icon = form.querySelector('#submit-icon');
    const btnText = submitBtn.querySelector('span');

    if (submitBtn && spinner && icon) {
        submitBtn.disabled = true;
        spinner.classList.remove('hidden');
        icon.classList.add('hidden');
        btnText.textContent = 'SENDING INQUIRY...';
    }

    // Setup templates variables and parameters
    const bookingRef = `AP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const params = {
        booking_ref: bookingRef,
        timestamp: timestamp,
        guest_name: nameInput.value.trim(),
        guest_email: emailInput.value.trim(),
        guest_phone: phoneInput.value.trim(),
        guest_address: addressInput.value.trim(),
        room_type: roomSelect.value,
        check_in: formatDateStr(modalCheckIn.value),
        check_out: formatDateStr(modalCheckOut.value),
        guests_count: activeInquiryData ? activeInquiryData.guests : '2 Guests, 1 Room',
        owner_email: 'pravinmcy888@gmail.com'
    };

    const serviceId = window.EMAILJS_SERVICE_ID || EMAILJS_CONFIG.SERVICE_ID;
    const templateId = window.EMAILJS_TEMPLATE_ID || EMAILJS_CONFIG.TEMPLATE_ID;
    const publicKey = window.EMAILJS_PUBLIC_KEY || EMAILJS_CONFIG.PUBLIC_KEY;

    const hasCredentials = window.emailjs && 
                          publicKey && !publicKey.includes('YOUR_') && 
                          serviceId && !serviceId.includes('YOUR_') && 
                          templateId && !templateId.includes('YOUR_');

    function resetSubmitButton() {
        if (submitBtn && spinner && icon) {
            submitBtn.disabled = false;
            spinner.classList.add('hidden');
            icon.classList.remove('hidden');
            btnText.textContent = 'SEND BOOKING INQUIRY';
        }
    }

    if (hasCredentials) {
        window.emailjs.send(serviceId, templateId, params, publicKey)
            .then(() => {
                resetSubmitButton();
                closeBookingModal(modal);
                form.reset();
                showNotificationModal(params, true, bookingRef);
            })
            .catch((err) => {
                console.error("EmailJS Transmission Failure:", err);
                resetSubmitButton();
                showNotificationModal(params, false, bookingRef, () => {
                    // Retry execution
                    handleInquirySubmit(form, modal);
                });
            });
    } else {
        // Simulated workflow for local environment when keys are not yet configured
        console.log("SIMULATED EMAILJS SUBMISSION SUCCESS (No real keys configured):", params);
        setTimeout(() => {
            resetSubmitButton();
            closeBookingModal(modal);
            form.reset();
            showNotificationModal(params, true, bookingRef);
        }, 1200);
    }
}

function showModalInputError(inputEl, message) {
    if (!inputEl) return;
    inputEl.classList.add('input-error');
    const wrapper = inputEl.closest('.relative');
    if (wrapper) {
        // Remove existing error if any
        const existing = wrapper.querySelector('.error-msg');
        if (existing) existing.remove();

        const errorSpan = document.createElement('span');
        errorSpan.className = 'error-msg text-[10px] text-red-500 font-semibold mt-1 block animate-fade-in-up';
        errorSpan.textContent = message;
        wrapper.appendChild(errorSpan);
    }
}

function clearModalErrors() {
    document.querySelectorAll('#booking-modal .input-error').forEach(el => {
        el.classList.remove('input-error');
    });
    document.querySelectorAll('#booking-modal .error-msg').forEach(el => {
        el.remove();
    });
}

// Shows Success or Connection Error modal notifications
function showNotificationModal(params, isSuccess, bookingRef, onRetry) {
    let overlay = document.getElementById('notification-modal');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'notification-modal';
        overlay.className = 'modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md hidden';
        document.body.appendChild(overlay);
    }

    if (isSuccess) {
        overlay.innerHTML = `
            <div class="modal-content glass-card max-w-md w-full rounded-2xl p-6 md:p-8 text-center text-purple-dark relative">
                <div class="h-16 w-16 bg-gold/10 rounded-full flex items-center justify-center text-gold mx-auto mb-4 animate-bounce">
                    <i data-lucide="check-circle" class="h-10 w-10"></i>
                </div>
                
                <h3 class="text-2xl font-bold font-display mb-2 text-purple-dark uppercase tracking-wide">Booking Request Sent</h3>
                <p class="text-xs text-dark-muted mb-6 leading-relaxed">
                    Your luxury inquiry has been submitted. A reservation representative will contact you shortly to finalize details.
                </p>

                <!-- Inquiry Preview Details -->
                <div class="bg-purple/5 p-4 rounded-xl border border-purple/10 text-left text-xs mb-6 space-y-2">
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Reference Code</span>
                        <span class="font-bold text-gold">${bookingRef}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Guest Name</span>
                        <span class="font-semibold text-purple-dark">${params.guest_name}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Email Address</span>
                        <span class="font-semibold text-purple-dark">${params.guest_email}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Phone Number</span>
                        <span class="font-semibold text-purple-dark">${params.guest_phone}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Address</span>
                        <span class="font-semibold text-purple-dark truncate max-w-[200px]" title="${params.guest_address}">${params.guest_address}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Room Type</span>
                        <span class="font-semibold text-purple-dark">${params.room_type}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Guests Count</span>
                        <span class="font-semibold text-purple-dark">${params.guests_count}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Check-In</span>
                        <span class="font-semibold text-purple-dark">${params.check_in}</span>
                    </div>
                    <div class="flex justify-between border-b border-purple/5 pb-1">
                        <span class="text-purple-dark/50 font-semibold uppercase text-[9px] tracking-wider">Check-Out</span>
                        <span class="font-semibold text-purple-dark">${params.check_out}</span>
                    </div>
                    <div class="flex justify-between text-[10px] text-dark-muted/60">
                        <span>Submitted On</span>
                        <span>${params.timestamp}</span>
                    </div>
                </div>

                <button id="close-notification-modal" class="w-full bg-purple hover:bg-purple-light text-white font-bold text-xs tracking-widest uppercase py-3.5 rounded-xl transition-all hover-lift shadow-lg shadow-purple/15">
                    DONE
                </button>
            </div>
        `;
    } else {
        overlay.innerHTML = `
            <div class="modal-content glass-card max-w-md w-full rounded-2xl p-6 md:p-8 text-center text-purple-dark relative">
                <div class="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-4">
                    <i data-lucide="alert-triangle" class="h-10 w-10"></i>
                </div>
                
                <h3 class="text-2xl font-bold font-display mb-2 text-purple-dark uppercase tracking-wide">Submission Failed</h3>
                <p class="text-xs text-dark-muted mb-6 leading-relaxed">
                    We encountered a connection issue while transmitting your booking inquiry. Please check your network and try again.
                </p>

                <div class="flex gap-4">
                    <button id="retry-notification-modal" class="flex-1 bg-gold hover:bg-gold-hover text-purple-dark font-bold text-xs tracking-widest uppercase py-3.5 rounded-xl transition-all hover-lift shadow-lg shadow-gold/15">
                        RETRY
                    </button>
                    <button id="close-notification-modal" class="flex-1 border border-purple/30 text-purple hover:bg-purple/5 font-bold text-xs tracking-widest uppercase py-3.5 rounded-xl transition-all">
                        CANCEL
                    </button>
                </div>
            </div>
        `;
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons({
            attrs: { class: 'lucide' },
            nameAttr: 'data-lucide',
            nodeList: overlay.querySelectorAll('[data-lucide]')
        });
    }

    // Show overlay by removing hidden
    overlay.classList.remove('hidden');

    setTimeout(() => {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }, 50);

    const closeBtn = overlay.querySelector('#close-notification-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            overlay.classList.remove('active');
            setTimeout(() => {
                overlay.classList.add('hidden');
                document.body.style.overflow = '';
            }, 400);
        });
    }

    const retryBtn = overlay.querySelector('#retry-notification-modal');
    if (retryBtn && onRetry) {
        retryBtn.addEventListener('click', () => {
            overlay.classList.remove('active');
            setTimeout(() => {
                overlay.classList.add('hidden');
                onRetry();
            }, 400);
        });
    }
}

// Helper date formatter
function formatDateStr(dateStr) {
    if (!dateStr) return '';
    const dateValue = new Date(dateStr);
    if (isNaN(dateValue.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${dateValue.getDate()} ${months[dateValue.getMonth()]} ${dateValue.getFullYear()}`;
}
