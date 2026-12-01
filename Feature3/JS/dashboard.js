// ===================================
// CINEBOOK VENDOR DASHBOARD JS
// ===================================

// 1. ATTACH LOGGED IN VENDOR DATA TO UI
function updateVendorProfileUI() {
    let vendor = null;
    if (window.Store && typeof Store.getCurrentVendor === 'function') {
        vendor = Store.getCurrentVendor();
    }
    if (!vendor) {
        vendor = JSON.parse(localStorage.getItem('loggedInVendor') || 'null');
    }
    if (!vendor) return;

    // Initials (e.g. Vivek Gupta -> VG)
    const displayName = vendor.name || vendor.fullName || 'Vendor Partner';
    const displayCompany = vendor.company || vendor.businessName || 'Theatre Partner';
    const nameParts = displayName.trim().split(/\s+/);
    const initials = nameParts.length > 1
        ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
        : nameParts[0].slice(0, 2).toUpperCase();

    // Sidebar bottom
    const sbAvatar = document.querySelector(".sidebar-bottom .vendor-avatar");
    const sbTitle  = document.querySelector(".sidebar-bottom h4");
    const sbSub    = document.querySelector(".sidebar-bottom p");
    if (sbAvatar) sbAvatar.textContent = initials;
    if (sbTitle)  sbTitle.textContent  = displayCompany;
    if (sbSub)    sbSub.textContent    = displayName;

    // Topbar profile
    const tbAvatar = document.querySelector(".topbar .profile-avatar");
    const tbName   = document.querySelector(".topbar .profile h4");
    const tbComp   = document.querySelector(".topbar .profile p");
    if (tbAvatar) tbAvatar.textContent = initials;
    if (tbName)   tbName.textContent   = displayName;
    if (tbComp)   tbComp.textContent   = displayCompany;
}

// 2. SIDEBAR NAVIGATION
const menuItems = document.querySelectorAll(".menu-item");
menuItems.forEach(function(item) {
    item.addEventListener("click", function(event) {
        const link = item.getAttribute("href");
        if (!link || link === "#") {
            event.preventDefault();
        }
        menuItems.forEach(function(menu) {
            menu.classList.remove("active");
        });
        item.classList.add("active");
    });
});

// 3. NOTIFICATION BUTTON
const notificationBtn = document.querySelector(".notification-btn");
if (notificationBtn) {
    notificationBtn.addEventListener("click", function() {
        alert("You are all caught up! No new notifications.");
    });
}

// 4. DATE BUTTON
const dateBtn = document.querySelector(".date-btn");
if (dateBtn) {
    dateBtn.addEventListener("click", function() {
        alert("Showing today's dashboard overview.");
    });
}

// 5. REVENUE FILTER
const revenueFilter = document.querySelector(".panel-header select");
if (revenueFilter) {
    revenueFilter.addEventListener("change", function() {
        alert("Selected filter: " + revenueFilter.value);
    });
}

// 6. VIEW ALL BOOKINGS
const viewAllBtn = document.querySelector(".bookings-panel .panel-header a");
if (viewAllBtn) {
    viewAllBtn.addEventListener("click", function(event) {
        event.preventDefault();
        window.location.href = "bookings.html";
    });
}

// 7. RENDER RECENT BOOKINGS & STATS FROM STORE
function renderDashboardData() {
    if (!window.Store) return;

    const allBookings = Store.getBookings();
    const allMovies   = Store.getMovies();
    const allShows    = JSON.parse(localStorage.getItem("cinebookShows") || "[]");

    // Stats
    const totalBookings = allBookings.length;
    const totalRevenue  = allBookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
    const activeShows   = allShows.length > 0 ? allShows.length : allMovies.length;

    const bookingCountEl = document.querySelector(".stats-grid .stat-card:nth-child(1) h2");
    if (bookingCountEl && totalBookings > 0) {
        bookingCountEl.textContent = totalBookings.toLocaleString();
    }

    const revEl = document.querySelector(".stats-grid .stat-card:nth-child(2) h2");
    if (revEl && totalRevenue > 0) {
        revEl.textContent = `₹${totalRevenue.toLocaleString()}`;
    }

    const showsEl = document.querySelector(".stats-grid .stat-card:nth-child(3) h2");
    if (showsEl && activeShows > 0) {
        showsEl.textContent = activeShows;
    }

    // Render bookings table if bookings exist in Store
    const tbody = document.querySelector(".table-wrapper tbody");
    if (tbody && allBookings.length > 0) {
        tbody.innerHTML = "";
        allBookings.slice(0, 5).forEach(b => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>#${b.id || 'CB100'}</td>
                <td>${b.customer || 'Customer'}</td>
                <td>${b.movie || 'Movie'}</td>
                <td>${b.showTime || '07:00 PM'}</td>
                <td>₹${b.amount || 250}</td>
                <td><span class="status confirmed">Confirmed</span></td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// 8. SYNC WITH API IF AVAILABLE
if (window.API) {
    Promise.all([
        API.get("bookings").catch(() => null),
        API.get("movies").catch(() => null),
        API.get("shows").catch(() => null)
    ]).then(([bookingsData, moviesData, showsData]) => {
        if (Array.isArray(bookingsData) && bookingsData.length > 0 && window.Store) {
            localStorage.setItem("ch_bookings", JSON.stringify(bookingsData));
            renderDashboardData();
        }
    });
}

// Run on load
document.addEventListener("DOMContentLoaded", () => {
    updateVendorProfileUI();
    renderDashboardData();
});
updateVendorProfileUI();
renderDashboardData();
