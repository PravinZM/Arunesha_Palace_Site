// js/utils.js - Shared utility functions

// Helper to format dates in local timezone as YYYY-MM-DD
export const formatLocalYYYYMMDD = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

// Sync helper to update homepage date pickers from modal edits
export function syncHomepageDates(checkInVal, checkOutVal) {
    const checkInInput = document.getElementById('check-in-date');
    const checkOutInput = document.getElementById('check-out-date');
    
    if (checkInInput && checkInVal) {
        checkInInput.value = checkInVal;
        if (window.updateCustomDateDisplay) {
            window.updateCustomDateDisplay('check-in');
        }
    }
    if (checkOutInput && checkOutVal) {
        checkOutInput.value = checkOutVal;
        if (window.updateCustomDateDisplay) {
            window.updateCustomDateDisplay('check-out');
        }
    }
    // Update min check-out constraint on homepage search card
    if (checkInInput && checkOutInput && checkInInput.value) {
        const inDate = new Date(checkInInput.value);
        inDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(inDate);
        nextDay.setDate(inDate.getDate() + 1);
        checkOutInput.setAttribute('min', formatLocalYYYYMMDD(nextDay));
    }
}
