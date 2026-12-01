// ===================================
// CINEBOOK VENDOR REPORTS & ANALYTICS
// Connected to shared Store (data.js) & API
// ===================================

function getAllBookings() {
    let list = [];
    if (window.Store && typeof Store.getBookings === 'function') {
        list = Store.getBookings();
    }
    const legacy = JSON.parse(localStorage.getItem("cinebookBookings") || "[]");
    const ids = new Set(list.map(b => String(b.id)));
    legacy.forEach(b => {
        if (!ids.has(String(b.id))) {
            list.push(b);
            ids.add(String(b.id));
        }
    });
    return list;
}

function getAllMovies() {
    if (window.Store && typeof Store.getVendorMovies === 'function') {
        return Store.getVendorMovies();
    }
    return JSON.parse(localStorage.getItem("cinebookMovies") || "[]");
}

function renderReports() {
    const bookings = getAllBookings();
    const movies = getAllMovies();
    const shows = JSON.parse(localStorage.getItem("cinebookShows") || "[]");

    const confirmedBookings = bookings.filter(
        booking => (booking.status || "confirmed").toLowerCase() === "confirmed"
    );

    // TOTAL BOOKINGS
    const bEl = document.getElementById("reportBookings");
    if (bEl) bEl.textContent = bookings.length;

    // TOTAL REVENUE
    const totalRevenue = confirmedBookings.reduce(
        (total, booking) => total + Number(booking.amount || booking.total || 0), 0
    );
    const rEl = document.getElementById("reportRevenue");
    if (rEl) rEl.textContent = "₹" + totalRevenue.toLocaleString("en-IN");

    // TOTAL SHOWS
    const sEl = document.getElementById("reportShows");
    if (sEl) sEl.textContent = shows.length;

    // TOTAL MOVIES
    const mEl = document.getElementById("reportMovies");
    if (mEl) mEl.textContent = movies.length;

    // BOOKING TABLE
    const reportTable = document.getElementById("reportTable");
    if (!reportTable) return;

    if (bookings.length === 0) {
        reportTable.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;padding:1.5rem;color:#888;">No bookings available.</td>
            </tr>
        `;
    } else {
        reportTable.innerHTML = "";
        bookings.forEach(booking => {
            const row = document.createElement("tr");
            const bId = booking.id || "N/A";
            const movie = booking.movie || booking.movieTitle || "N/A";
            const seats = Array.isArray(booking.seats) ? booking.seats.join(", ") : (booking.seats || "N/A");
            const amount = Number(booking.amount || booking.total || 0);
            const status = booking.status || "Confirmed";

            row.innerHTML = `
                <td>#${bId}</td>
                <td>${movie}</td>
                <td>${seats}</td>
                <td>₹${amount.toLocaleString("en-IN")}</td>
                <td><span style="font-weight:600;color:${status.toLowerCase() === 'confirmed' ? '#2e7d32' : '#f57c00'}">${status}</span></td>
            `;
            reportTable.appendChild(row);
        });
    }
}

document.addEventListener("DOMContentLoaded", renderReports);
