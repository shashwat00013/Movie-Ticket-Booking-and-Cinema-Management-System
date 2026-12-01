// ============================================================
//  vendor.js  —  Vendor Login connected to shared data.js Store
// ============================================================

const loginForm     = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const togglePwd     = document.getElementById('togglePassword');
const toast         = document.getElementById('toast');

// Show/hide password
if (togglePwd) {
    togglePwd.addEventListener('click', function () {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePwd.textContent = 'Hide';
        } else {
            passwordInput.type = 'password';
            togglePwd.textContent = 'Show';
        }
    });
}

function showToast(message) {
    if (!toast) {
        alert(message);
        return;
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3000);
}

// Resilient vendor finder function that inspects Store, cinebookVendors, and ch_vendors
function findMatchingVendor(email, password) {
    const emailNorm = (email || '').toLowerCase().trim();
    const pwdNorm = (password || '').trim();

    // 1. Try Store.findVendor if Store is available
    if (window.Store && typeof Store.findVendor === 'function') {
        const vendor = Store.findVendor(emailNorm, pwdNorm);
        if (vendor) return vendor;
    }

    // 2. Direct fallback from cinebookVendors (localStorage)
    try {
        const legacyList = JSON.parse(localStorage.getItem('cinebookVendors') || '[]');
        const match = legacyList.find(function (v) {
            const vEmail = (v.email || '').toLowerCase().trim();
            const vPwd = (v.password || '').trim();
            return vEmail === emailNorm && vPwd === pwdNorm;
        });
        if (match) {
            return {
                id: match.id || ('v_' + Date.now()),
                name: match.fullName || match.name || 'Vendor',
                company: match.businessName || match.company || 'Theatre Partner',
                email: match.email,
                phone: match.mobile || match.phone || '',
                city: match.address || match.city || '',
                password: match.password
            };
        }
    } catch (e) {
        console.warn('Error checking cinebookVendors:', e);
    }

    // 3. Direct fallback from ch_vendors (localStorage)
    try {
        const chList = JSON.parse(localStorage.getItem('ch_vendors') || '[]');
        const match = chList.find(function (v) {
            const vEmail = (v.email || '').toLowerCase().trim();
            const vPwd = (v.password || '').trim();
            return vEmail === emailNorm && vPwd === pwdNorm;
        });
        if (match) return match;
    } catch (e) {
        console.warn('Error checking ch_vendors:', e);
    }

    // 4. Fallback for seeded default vendor
    if (emailNorm === 'vendor@gmail.com' && pwdNorm === 'Vendor@123') {
        return {
            id: 'v1',
            name: 'Vivek Gupta',
            company: 'PVR Phoenix',
            email: 'vendor@gmail.com',
            phone: '9876543210',
            city: 'Mumbai',
            password: 'Vendor@123'
        };
    }

    return null;
}

// Login form submit
loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const email    = document.getElementById('email').value.trim();
    const password = passwordInput.value;

    if (!email)    { showToast('Please enter your email address.'); return; }
    if (!password) { showToast('Please enter your password.'); return; }

    let vendor = null;

    // Optional API call if backend is running
    if (window.API && typeof API.login === 'function') {
        try {
            const res = await API.login('vendor', { email, password });
            vendor = res.vendor || res.user || res.data || res;
        } catch (err) {
            // Backend offline or error — fallback silently to local verification
            console.log('Backend API offline or returned error, using local storage:', err.message);
        }
    }

    // Local verification
    if (!vendor) {
        vendor = findMatchingVendor(email, password);
    }

    if (!vendor) {
        showToast('Invalid email or password. Please try again.');
        return;
    }

    // Save session in Store
    if (window.Store && typeof Store.setSession === 'function') {
        Store.setSession({
            type:    'vendor',
            id:      vendor.id,
            name:    vendor.name || vendor.fullName,
            email:   vendor.email,
            company: vendor.company || vendor.businessName
        });
    }

    // Save session for all Feature 3 pages (both formats for 100% compatibility)
    localStorage.setItem('loggedInVendor', JSON.stringify({
        id:           vendor.id,
        fullName:     vendor.name || vendor.fullName,
        name:         vendor.name || vendor.fullName,
        email:        vendor.email,
        businessName: vendor.company || vendor.businessName,
        company:      vendor.company || vendor.businessName
    }));

    sessionStorage.setItem('ch_session', JSON.stringify({
        type:    'vendor',
        id:      vendor.id,
        name:    vendor.name || vendor.fullName,
        email:   vendor.email,
        company: vendor.company || vendor.businessName
    }));

    showToast('Login successful! Welcome, ' + (vendor.name || vendor.fullName || 'Partner') + ' 🎬');

    setTimeout(function () {
        window.location.href = 'dashboard.html';
    }, 1000);
});

// Forgot password
var forgotBtn = document.getElementById('forgotPassword');
if (forgotBtn) {
    forgotBtn.addEventListener('click', function (event) {
        event.preventDefault();
        showToast('Password recovery coming soon.');
    });
}

// Help & Support
var supportLink = document.querySelector('.support-link');
if (supportLink) {
    supportLink.addEventListener('click', function (event) {
        event.preventDefault();
        showToast('Support section coming soon.');
    });
}
