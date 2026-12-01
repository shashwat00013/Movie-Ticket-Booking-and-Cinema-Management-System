// ===================================
// VENDOR PROFILE MANAGEMENT
// Connected to shared Store (data.js) & API
// ===================================

const profileForm = document.getElementById("profileForm");

function loadVendorProfile() {
    const vendor = (window.Store && typeof Store.getCurrentVendor === 'function')
        ? Store.getCurrentVendor()
        : (JSON.parse(localStorage.getItem("cinebookProfile")) || {});

    if (vendor) {
        const nameEl = document.getElementById("vendorName");
        const bNameEl = document.getElementById("businessName");
        const emailEl = document.getElementById("vendorEmail");
        const phoneEl = document.getElementById("vendorPhone");
        const addrEl = document.getElementById("vendorAddress");

        if (nameEl)  nameEl.value  = vendor.name || vendor.fullName || vendor.vendorName || "";
        if (bNameEl) bNameEl.value = vendor.company || vendor.businessName || "";
        if (emailEl) emailEl.value = vendor.email || vendor.vendorEmail || "";
        if (phoneEl) phoneEl.value = vendor.phone || vendor.mobile || vendor.vendorPhone || "";
        if (addrEl)  addrEl.value  = vendor.city || vendor.address || vendor.vendorAddress || "";
    }
}

// Load notification settings
const savedSettings = JSON.parse(localStorage.getItem("cinebookSettings")) || {};
const emailNotif = document.getElementById("emailNotifications");
const smsNotif = document.getElementById("smsNotifications");

if (emailNotif) emailNotif.checked = savedSettings.emailNotifications !== false;
if (smsNotif) smsNotif.checked = savedSettings.smsNotifications || false;

// Save profile
if (profileForm) {
    profileForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name    = document.getElementById("vendorName").value.trim();
        const company = document.getElementById("businessName").value.trim();
        const email   = document.getElementById("vendorEmail").value.trim();
        const phone   = document.getElementById("vendorPhone").value.trim();
        const address = document.getElementById("vendorAddress").value.trim();

        if (!/^\d{10}$/.test(phone)) {
            alert("Please enter a valid 10-digit phone number.");
            return;
        }

        const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i;
        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const updated = {
            name: name,
            company: company,
            email: email,
            phone: phone,
            city: address
        };

        // 1. Update in Store
        if (window.Store) {
            const vendors = Store.getVendors();
            const curr = Store.getCurrentVendor();
            const idx = vendors.findIndex(v => v.id === curr.id || v.email === curr.email);
            if (idx !== -1) {
                Object.assign(vendors[idx], updated);
                Store.saveVendors(vendors);
            } else {
                Store.addVendor({ id: 'v_' + Date.now(), ...updated, password: 'Vendor@123' });
            }
            Store.setSession({ type: 'vendor', id: curr.id, name, company, email });
        }

        // 2. Also keep legacy keys in sync
        localStorage.setItem("loggedInVendor", JSON.stringify({
            fullName: name,
            businessName: company,
            email: email
        }));
        localStorage.setItem("cinebookProfile", JSON.stringify({
            vendorName: name,
            businessName: company,
            vendorEmail: email,
            vendorPhone: phone,
            vendorAddress: address
        }));

        if (window.API) {
            try {
                await API.put("vendors", "current", updated);
            } catch (_) {}
        }

        alert("Profile saved successfully! ✅");
    });
}

function saveNotificationSettings() {
    const settings = {
        emailNotifications: emailNotif ? emailNotif.checked : true,
        smsNotifications: smsNotif ? smsNotif.checked : false
    };
    localStorage.setItem("cinebookSettings", JSON.stringify(settings));
}

if (emailNotif) emailNotif.addEventListener("change", saveNotificationSettings);
if (smsNotif) smsNotif.addEventListener("change", saveNotificationSettings);

document.addEventListener("DOMContentLoaded", loadVendorProfile);
loadVendorProfile();
