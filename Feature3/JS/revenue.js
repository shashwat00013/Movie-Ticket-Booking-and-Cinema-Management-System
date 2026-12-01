// ===================================
// CINEBOOK VENDOR REVENUE MANAGEMENT
// Connected to shared Store (data.js) & API
// ===================================

function getAllBookings() {
    let list = [];
    if (window.Store && typeof Store.getBookings === 'function') {
        list = Store.getBookings();
    }
    const legacy = JSON.parse(localStorage.getItem("cinebookBookings") || "[]");
    // Merge without duplicates by id
    const ids = new Set(list.map(b => String(b.id)));
    legacy.forEach(b => {
        if (!ids.has(String(b.id))) {
            list.push(b);
            ids.add(String(b.id));
        }
    });
    return list;
}

let bookings = getAllBookings();
const revenueTable = document.getElementById("revenueTable");

function renderRevenue() {
    if (!revenueTable) return;
    revenueTable.innerHTML = "";
    bookings = getAllBookings();

    const today = new Date().toLocaleDateString("en-CA");

    const confirmedBookings = bookings.filter(
        booking => (booking.status || 'Confirmed').toLowerCase() === "confirmed"
    );

    const totalRevenue = confirmedBookings.reduce(
        (total, booking) => total + Number(booking.amount || booking.total || 0), 0
    );

    const todayBookings = confirmedBookings.filter(
        booking => (booking.date || booking.showDate || "") === today
    );

    const todayRevenue = todayBookings.reduce(
        (total, booking) => total + Number(booking.amount || booking.total || 0), 0
    );

    const elTotal = document.getElementById("totalRevenue");
    const elToday = document.getElementById("todayRevenue");
    const elTrans = document.getElementById("totalTransactions");

    if (elTotal) elTotal.textContent = "₹" + totalRevenue.toLocaleString("en-IN");
    if (elToday) elToday.textContent = "₹" + todayRevenue.toLocaleString("en-IN");
    if (elTrans) elTrans.textContent = confirmedBookings.length;

    const searchInput = document.getElementById("searchRevenue");
    const filterInput = document.getElementById("revenueFilter");
    const search = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const filter = filterInput ? filterInput.value : "all";

    const filteredBookings = confirmedBookings.filter(booking => {
        const id = String(booking.id || "").toLowerCase();
        const movie = String(booking.movie || booking.movieTitle || "").toLowerCase();
        const bDate = booking.date || booking.showDate || "";
        const matchesSearch = id.includes(search) || movie.includes(search);
        return matchesSearch && (filter === "all" || bDate === today);
    });

    if (filteredBookings.length === 0) {
        revenueTable.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:#888;">No revenue records found.</td></tr>`;
        return;
    }

    filteredBookings.forEach(booking => {
        const row = document.createElement("tr");
        const bId = booking.id || "CB" + Math.floor(1000 + Math.random() * 9000);
        const movie = booking.movie || booking.movieTitle || "Movie";
        const date = booking.date || booking.showDate || today;
        const seats = Array.isArray(booking.seats) ? booking.seats.join(", ") : (booking.seats || 2);
        const amount = Number(booking.amount || booking.total || 0);

        row.innerHTML = `
            <td>#${bId}</td>
            <td>${movie}</td>
            <td>${date}</td>
            <td>${seats}</td>
            <td>₹${amount.toLocaleString("en-IN")}</td>
            <td><span class="status" style="background:#e8f5e9;color:#2e7d32;padding:4px 8px;border-radius:4px;font-size:12px;font-weight:600;">Confirmed</span></td>
        `;
        revenueTable.appendChild(row);
    });
}

document.addEventListener("DOMContentLoaded", function () {
    renderRevenue();
    const searchInput = document.getElementById("searchRevenue");
    const filterInput = document.getElementById("revenueFilter");
    if (searchInput) searchInput.addEventListener("input", renderRevenue);
    if (filterInput) filterInput.addEventListener("change", renderRevenue);
});
