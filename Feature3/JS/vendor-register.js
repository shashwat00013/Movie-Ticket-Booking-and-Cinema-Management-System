// ============================================================
//  vendor-register.js  —  Vendor Registration using shared Store
// ============================================================

const registerForm = document.getElementById('registerForm');

registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const fullName     = document.getElementById('fullName').value.trim();
    const businessName = document.getElementById('businessName').value.trim();
    const email        = document.getElementById('registerEmail').value.trim();
    const mobile       = document.getElementById('mobileNumber').value.trim();
    const address      = document.getElementById('businessAddress').value.trim();
    const password     = document.getElementById('registerPassword').value;
    const confirmPwd   = document.getElementById('confirmPassword').value;

    // Email validation
    const emailPattern = /^[A-Za-z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/i;
    if (!emailPattern.test(email)) {
        alert('Please enter a valid email address (Gmail, Yahoo, Outlook or Hotmail).');
        return;
    }

    // Mobile validation
    if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert('Please enter a valid 10-digit Indian mobile number.');
        return;
    }

    // Password strength
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordPattern.test(password)) {
        alert('Password must have 8+ chars, uppercase, lowercase, number and special character.');
        return;
    }

    // Confirm password
    if (password !== confirmPwd) {
        alert('Passwords do not match.');
        return;
    }

    // Check duplicate email using shared Store or local list
    const checkEmail = (email || '').toLowerCase().trim();
    let isDuplicate = false;
    if (window.Store && typeof Store.vendorEmailExists === 'function') {
        isDuplicate = Store.vendorEmailExists(checkEmail);
    } else {
        const localVendors = JSON.parse(localStorage.getItem("cinebookVendors") || "[]");
        isDuplicate = localVendors.some(v => (v.email || '').toLowerCase().trim() === checkEmail);
    }
    if (isDuplicate) {
        alert('This email is already registered. Please login instead.');
        return;
    }

    // Build vendor object compatible with shared Store
    const vendor = {
        id:        (window.Store ? Store.generateId('v') : 'v_' + Date.now()),
        name:      fullName,
        company:   businessName,
        email:     email,
        phone:     mobile,
        city:      address,          // address stored in city field for legacy compat
        password:  password,
        createdAt: new Date().toISOString()
    };

    if (window.API) {
        try {
            await API.create('vendors', vendor);
        } catch (err) {
            console.warn('[API] Backend offline, storing vendor locally:', err);
        }
    }

    // Save to shared Store (also syncs cinebookVendors for Feature3 backward compat)
    if (window.Store) {
        Store.addVendor(vendor);
    } else {
        let vendors = JSON.parse(localStorage.getItem("cinebookVendors")) || [];
        vendors.push(vendor);
        localStorage.setItem("cinebookVendors", JSON.stringify(vendors));
    }

    alert('Registration successful! Welcome to CineBook, ' + fullName + '!');
    window.location.href = 'vendor-login.html';
});
