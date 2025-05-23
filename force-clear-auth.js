// 🚨 FORCE CLEAR AUTH STATE - Execute this in browser console

console.log('🧹 FORCE CLEARING ALL AUTH DATA...');

// 1. Clear all localStorage
localStorage.clear();
console.log('✅ localStorage cleared');

// 2. Clear all sessionStorage  
sessionStorage.clear();
console.log('✅ sessionStorage cleared');

// 3. Clear all cookies
document.cookie.split(";").forEach(function(c) { 
    document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
});
console.log('✅ Cookies cleared');

// 4. Clear Redux store by dispatching logout
if (window.__REDUX_STORE__) {
    window.__REDUX_STORE__.dispatch({ type: 'auth/logout/fulfilled' });
    console.log('✅ Redux store cleared');
}

// 5. Force reload to ensure clean state
console.log('🔄 Reloading page for clean state...');
setTimeout(() => {
    window.location.reload();
}, 500);
