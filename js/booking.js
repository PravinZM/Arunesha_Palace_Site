// js/booking.js - Date pickers, guests counters, dropdowns, and search form validation

import { openBookingModal } from './validation.js';
import { formatLocalYYYYMMDD } from './utils.js';

export function initBooking() {
    const checkInInput = document.getElementById('check-in-date');
    const checkOutInput = document.getElementById('check-out-date');
    const checkInWrapper = checkInInput ? checkInInput.closest('.relative') : null;
    const checkOutWrapper = checkOutInput ? checkOutInput.closest('.relative') : null;

    const todayLocal = new Date();
    todayLocal.setHours(0, 0, 0, 0);
    const tomorrowLocal = new Date(todayLocal);
    tomorrowLocal.setDate(todayLocal.getDate() + 1);

    const todayStr = formatLocalYYYYMMDD(todayLocal);
    const tomorrowStr = formatLocalYYYYMMDD(tomorrowLocal);

    // Initialize check-in attributes and values
    if (checkInInput) {
        checkInInput.setAttribute('min', todayStr);
        
        const currentInDate = checkInInput.value ? new Date(checkInInput.value) : null;
        if (!checkInInput.value || (currentInDate && currentInDate < todayLocal)) {
            checkInInput.value = todayStr;
        }

        // When check-in changes, adjust check-out constraint
        checkInInput.addEventListener('change', () => {
            if (checkInInput.value) {
                const checkInDate = new Date(checkInInput.value);
                checkInDate.setHours(0, 0, 0, 0);
                const nextDay = new Date(checkInDate);
                nextDay.setDate(checkInDate.getDate() + 1);
                
                const checkOutMin = formatLocalYYYYMMDD(nextDay);
                checkOutInput.setAttribute('min', checkOutMin);
                
                // If check-out is currently before or equal to check-in, auto-adjust
                if (checkOutInput.value) {
                    const checkOutDate = new Date(checkOutInput.value);
                    checkOutDate.setHours(0, 0, 0, 0);
                    if (checkOutDate <= checkInDate) {
                        checkOutInput.value = checkOutMin;
                        if (window.updateCustomDateDisplay) {
                            window.updateCustomDateDisplay('check-out');
                        }
                    }
                }
            }
            
            // Clear check-in error inline and update validation
            clearInputError('check-in-date');
            // If check-out was adjusted or is now valid, clear its error too
            if (checkOutInput.value && checkInInput.value) {
                const inD = new Date(checkInInput.value);
                const outD = new Date(checkOutInput.value);
                if (outD > inD) {
                    clearInputError('check-out-date');
                }
            }
        });
    }

    // Initialize check-out attributes and values
    if (checkOutInput) {
        const checkInDate = checkInInput && checkInInput.value ? new Date(checkInInput.value) : todayLocal;
        checkInDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(checkInDate);
        nextDay.setDate(checkInDate.getDate() + 1);
        const checkOutMin = formatLocalYYYYMMDD(nextDay);

        checkOutInput.setAttribute('min', checkOutMin);
        
        const currentOutDate = checkOutInput.value ? new Date(checkOutInput.value) : null;
        if (!checkOutInput.value || (currentOutDate && currentOutDate <= checkInDate)) {
            checkOutInput.value = checkOutMin;
        }

        checkOutInput.addEventListener('change', () => {
            clearInputError('check-out-date');
        });
    }

    // Trigger visual display updates for default values
    if (window.updateCustomDateDisplay) {
        if (checkInInput) window.updateCustomDateDisplay('check-in');
        if (checkOutInput) window.updateCustomDateDisplay('check-out');
    }

    // Bind wrappers to programmatically trigger date pickers for enhanced click responsiveness
    if (checkInWrapper && checkInInput) {
        checkInWrapper.addEventListener('click', (e) => {
            if (e.target !== checkInInput) {
                try {
                    checkInInput.showPicker();
                } catch (err) {
                    checkInInput.focus();
                }
            }
        });
    }

    if (checkOutWrapper && checkOutInput) {
        checkOutWrapper.addEventListener('click', (e) => {
            if (e.target !== checkOutInput) {
                try {
                    checkOutInput.showPicker();
                } catch (err) {
                    checkOutInput.focus();
                }
            }
        });
    }

    // Guests & Rooms counter dropdown logic
    const guestsInputBtn = document.getElementById('guests-input-btn');
    const guestsDropdown = document.getElementById('guests-dropdown');
    
    let adultsCount = 2;
    let kidsCount = 0;
    let roomsCount = 1;

    const adultsVal = document.getElementById('adults-val');
    const kidsVal = document.getElementById('kids-val');
    const roomsVal = document.getElementById('rooms-val');
    const guestsDisplay = document.getElementById('guests-display');

    if (guestsInputBtn && guestsDropdown) {
        const toggleChevron = (isOpen) => {
            const chevron = guestsInputBtn.querySelector('svg, .lucide-chevron-down');
            if (chevron) {
                chevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
                chevron.style.transition = 'transform 0.3s ease';
            }
        };

        // Toggle dropdown with show class
        guestsInputBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = guestsDropdown.classList.toggle('show');
            toggleChevron(isOpen);
        });

        // Close on clicking outside
        document.addEventListener('click', (e) => {
            if (!guestsDropdown.contains(e.target) && !guestsInputBtn.contains(e.target)) {
                guestsDropdown.classList.remove('show');
                toggleChevron(false);
            }
        });

        const updateGuestsText = () => {
            const totalGuests = adultsCount + kidsCount;
            if (guestsDisplay) {
                guestsDisplay.textContent = `${totalGuests} Guest${totalGuests > 1 ? 's' : ''}, ${roomsCount} Room${roomsCount > 1 ? 's' : ''}`;
            }
        };

        const setupCounter = (decId, incId, valEl, getVal, setVal, minVal) => {
            const decBtn = document.getElementById(decId);
            const incBtn = document.getElementById(incId);
            
            if (decBtn && incBtn && valEl) {
                decBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    let current = getVal();
                    if (current > minVal) {
                        current--;
                        setVal(current);
                        valEl.textContent = current;
                        updateGuestsText();
                    }
                });

                incBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    let current = getVal();
                    current++;
                    setVal(current);
                    valEl.textContent = current;
                    updateGuestsText();
                });
            }
        };

        setupCounter('adults-dec', 'adults-inc', adultsVal, () => adultsCount, (v) => adultsCount = v, 1);
        setupCounter('kids-dec', 'kids-inc', kidsVal, () => kidsCount, (v) => kidsCount = v, 0);
        setupCounter('rooms-dec', 'rooms-inc', roomsVal, () => roomsCount, (v) => roomsCount = v, 1);
    }

    // Availability validation check
    const checkAvailabilityBtn = document.getElementById('check-availability-btn');
    if (checkAvailabilityBtn) {
        checkAvailabilityBtn.addEventListener('click', () => {
            if (validateBookingSearch()) {
                // Pre-fill modal data
                const checkInVal = checkInInput.value;
                const checkOutVal = checkOutInput.value;
                const guestsText = `${adultsCount + kidsCount} Guests (${adultsCount} Adults, ${kidsCount} Children), ${roomsCount} Room(s)`;
                
                openBookingModal({
                    checkIn: checkInVal,
                    checkOut: checkOutVal,
                    guests: guestsText,
                    roomsCount: roomsCount,
                    adultsCount: adultsCount,
                    kidsCount: kidsCount
                });
            }
        });
    }

    // Room card Book Now trigger hooks
    document.querySelectorAll('a[href^="#room-detail-"]').forEach(link => {
        link.addEventListener('click', (e) => {
            // Find room type from card header
            const card = link.closest('.bg-white, [id="suites"]');
            if (card) {
                const roomTitleEl = card.querySelector('h3');
                if (roomTitleEl) {
                    e.preventDefault();
                    e.stopPropagation();
                    const roomType = roomTitleEl.textContent.trim();
                    
                    // Pre-fill values and launch modal
                    const today = new Date();
                    const tomorrow = new Date(today);
                    tomorrow.setDate(today.getDate() + 1);
                    
                    const checkInVal = checkInInput && checkInInput.value ? checkInInput.value : formatLocalYYYYMMDD(today);
                    const checkOutVal = checkOutInput && checkOutInput.value ? checkOutInput.value : formatLocalYYYYMMDD(tomorrow);
                    const guestsText = `${adultsCount + kidsCount} Guests (${adultsCount} Adults, ${kidsCount} Children), ${roomsCount} Room(s)`;
                    
                    openBookingModal({
                        checkIn: checkInVal,
                        checkOut: checkOutVal,
                        guests: guestsText,
                        roomsCount: roomsCount,
                        adultsCount: adultsCount,
                        kidsCount: kidsCount,
                        roomType: roomType
                    });
                }
            }
        });
    });
}

// Validation function helper
export function validateBookingSearch() {
    const checkInInput = document.getElementById('check-in-date');
    const checkOutInput = document.getElementById('check-out-date');
    
    // Clear previous errors
    clearValidationErrors();
    
    let isValid = true;
    
    // Check-In Date Empty field validation
    if (!checkInInput || !checkInInput.value) {
        showValidationError('check-in-date', 'Please select check-in date');
        isValid = false;
    }
    
    // Check-Out Date Empty field validation
    if (!checkOutInput || !checkOutInput.value) {
        showValidationError('check-out-date', 'Please select check-out date');
        isValid = false;
    }
    
    // Check dates relative to today & each other
    if (checkInInput && checkInInput.value && checkOutInput && checkOutInput.value) {
        const inDate = new Date(checkInInput.value);
        inDate.setHours(0, 0, 0, 0);
        const outDate = new Date(checkOutInput.value);
        outDate.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (inDate < today) {
            showValidationError('check-in-date', 'Please enter a valid check-in date');
            isValid = false;
        }
        
        if (outDate <= inDate) {
            showValidationError('check-out-date', 'Check-out must be after check-in');
            isValid = false;
        }
    }
    
    return isValid;
}

export function showValidationError(inputId, message) {
    const inputEl = document.getElementById(inputId);
    if (!inputEl) return;
    
    const wrapper = inputEl.closest('.relative');
    if (wrapper) {
        wrapper.classList.add('input-error');
        
        // Remove existing error if any
        const existing = wrapper.querySelector('.error-msg');
        if (existing) existing.remove();
        
        const errorSpan = document.createElement('span');
        errorSpan.className = 'error-msg absolute left-3 -bottom-6 z-20';
        errorSpan.textContent = message;
        wrapper.appendChild(errorSpan);
    }
}

export function clearInputError(inputId) {
    const inputEl = document.getElementById(inputId);
    if (!inputEl) return;
    const wrapper = inputEl.closest('.relative');
    if (wrapper) {
        wrapper.classList.remove('input-error');
        const errorSpan = wrapper.querySelector('.error-msg');
        if (errorSpan) errorSpan.remove();
    }
}

export function clearValidationErrors() {
    document.querySelectorAll('.input-error').forEach(el => {
        el.classList.remove('input-error');
        const errorSpan = el.querySelector('.error-msg');
        if (errorSpan) errorSpan.remove();
    });
}
