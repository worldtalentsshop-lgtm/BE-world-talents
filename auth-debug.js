// 🧹 Quick Auth State Cleaner
// Run this script in browser console to fix corrupted auth state

function clearAuthState() {
    console.log('🧹 Clearing corrupted auth state...');
    
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('auth');
    localStorage.removeItem('pendingPensationId');
    localStorage.removeItem('pendingPensationType');
    
    // Clear sessionStorage
    sessionStorage.clear();
    
    // Clear Redux state by reloading
    console.log('✅ Auth data cleared. Reloading page...');
    window.location.reload();
}

// Auto-run if corrupted state detected
const checkAndFix = () => {
    const token = localStorage.getItem('token');
    const isAuthCorrupted = token && !document.querySelector('[data-testid="authenticated-user"]');
    
    if (isAuthCorrupted) {
        console.log('🐛 Corrupted auth state detected. Auto-fixing...');
        clearAuthState();
    } else {
        console.log('✅ Auth state looks good');
    }
};

// Export functions for manual use
window.clearAuthState = clearAuthState;
window.checkAndFix = checkAndFix;

console.log('🛠️ Auth debug tools loaded. Use clearAuthState() to fix issues.');
