// ===================================
// CINEBOOK VENDOR MOVIE MANAGEMENT
// Connected to shared Store (data.js) & API
// ===================================

const movieGrid = document.getElementById("movieGrid");

function getStoreVendorMovies() {
    if (window.Store && typeof Store.getVendorMovies === 'function') {
        return Store.getVendorMovies();
    }
    return JSON.parse(localStorage.getItem("cinebookMovies") || "[]");
}

let movies = getStoreVendorMovies();

function saveMovies() {
    localStorage.setItem("cinebookMovies", JSON.stringify(movies));
}

function renderMovies() {
    if (!movieGrid) return;
    movieGrid.innerHTML = "";

    // Refresh from Store if available
    if (window.Store && typeof Store.getVendorMovies === 'function') {
        movies = Store.getVendorMovies();
    }

    const searchInput = document.getElementById("searchMovie");
    const filterInput = document.getElementById("statusFilter");
    const search = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const filter = filterInput ? filterInput.value : "all";

    const filteredMovies = movies.filter(movie => {
        const title = (movie.name || movie.title || "").toLowerCase();
        const matchesSearch = title.includes(search);
        if (!matchesSearch) return false;
        if (filter === "all") return true;
        if (filter === "Now Showing") return movie.status === "Now Showing" || movie.status === "approved";
        if (filter === "Coming Soon") return movie.status === "Coming Soon" || movie.status === "Pending Admin Approval";
        return true;
    });

    if (filteredMovies.length === 0) {
        movieGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:2rem;color:#888;">No movies found. Click "+ Add Movie" above to submit one to the Admin!</p>`;
    }

    filteredMovies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";

        const isPending = movie.isPending || movie.status === "Pending Admin Approval" || movie.status === "pending";
        const statusClass = isPending ? "coming" : "";
        const statusStyle = isPending
            ? "background:#fef9e7;color:#d68910;border:1px solid #f9e79f;"
            : "background:#d5f5e3;color:#1e8449;";
        const statusLabel = isPending ? "⏳ Pending Admin Approval" : "✅ Approved / Live";

        card.innerHTML = `
            <div class="movie-icon">🎬</div>
            <h3>${movie.name || movie.title}</h3>
            <p>Genre: ${movie.genre || 'Action'}</p>
            <p>Language: ${movie.language || 'Hindi'}</p>
            <p>Duration: ${movie.duration || '120 min'}</p>

            <span class="movie-status ${statusClass}" style="${statusStyle}">
                ${statusLabel}
            </span>

            <div class="movie-actions" style="margin-top:1rem;">
                <button class="edit-btn" onclick="editMovie('${movie.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteMovie('${movie.id}')">Delete</button>
            </div>
        `;

        movieGrid.appendChild(card);
    });

    const totalEl = document.getElementById("totalMovies");
    const nowEl   = document.getElementById("nowShowing");
    const soonEl  = document.getElementById("comingSoon");

    if (totalEl) totalEl.textContent = movies.length;
    if (nowEl)   nowEl.textContent   = movies.filter(m => m.status === "Now Showing" || m.status === "approved").length;
    if (soonEl)  soonEl.textContent  = movies.filter(m => m.isPending || m.status === "Pending Admin Approval" || m.status === "Coming Soon").length;
}

// ADD MOVIE (Submits to Admin for approval)
document.getElementById("addMovieBtn").addEventListener("click", async function() {
    const name = prompt("Enter Movie Name (e.g. Devara):");
    if (!name || !name.trim()) return;

    const genre = prompt("Enter Movie Genre (Action / Drama / Comedy / Sci-Fi / Thriller):", "Action");
    if (!genre || !genre.trim()) return;

    const language = prompt("Enter Language (Hindi / Telugu / Tamil / English):", "Hindi");
    if (!language || !language.trim()) return;

    const duration = prompt("Enter Duration in minutes or format (e.g. 150):", "150");
    if (!duration || !duration.trim()) return;

    const vendor = (window.Store && typeof Store.getCurrentVendor === 'function')
        ? Store.getCurrentVendor()
        : { company: "Theatre Partner" };

    const movieData = {
        name: name.trim(),
        title: name.trim(),
        genre: genre.trim(),
        language: language.trim(),
        duration: duration.trim(),
        vendorName: vendor ? vendor.company : "Theatre Partner",
        status: "pending"
    };

    // 1. Submit to Store so Feature 1 Admin Dashboard sees it under Pending Submissions
    if (window.Store && typeof Store.submitVendorMovie === 'function') {
        Store.submitVendorMovie(movieData);
    }

    // 2. Submit to API if server is running
    if (window.API) {
        try {
            await API.create("pending-movies", movieData);
        } catch (err) {
            console.warn("[API] Backend offline, movie submitted locally to Store:", err);
        }
    }

    alert(`🎬 "${name.trim()}" has been submitted to Admin!\n\nIt is now pending approval in the Admin Dashboard (Feature 1). Once approved by Admin, it will go Live!`);

    renderMovies();
});

// EDIT MOVIE
async function editMovie(id) {
    const movie = movies.find(item => String(item.id) === String(id));
    if (!movie) return;

    const name = prompt("Movie Name:", movie.name || movie.title);
    if (!name) return;

    const genre = prompt("Genre:", movie.genre);
    if (!genre) return;

    const language = prompt("Language:", movie.language);
    if (!language) return;

    const duration = prompt("Duration:", movie.duration);
    if (!duration) return;

    Object.assign(movie, { name, title: name, genre, language, duration });

    // Update in Store pending or live
    if (window.Store) {
        const pending = Store.getPendingMovies();
        const pIdx = pending.findIndex(m => String(m.id) === String(id));
        if (pIdx !== -1) {
            Object.assign(pending[pIdx], { title: name, genre, language, duration });
            Store.savePendingMovies(pending);
        } else {
            const live = Store.getMovies();
            const lIdx = live.findIndex(m => String(m.id) === String(id));
            if (lIdx !== -1) {
                Object.assign(live[lIdx], { title: name, genre, language, duration });
                Store.saveMovies(live);
            }
        }
    }

    if (window.API) {
        try {
            await API.put("movies", id, movie);
        } catch (_) {}
    }

    saveMovies();
    renderMovies();
}

// DELETE MOVIE
async function deleteMovie(id) {
    const movie = movies.find(item => String(item.id) === String(id));
    const title = movie ? (movie.name || movie.title) : "this movie";

    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    if (window.Store) {
        // Remove from pending if pending
        const pending = Store.getPendingMovies().filter(m => String(m.id) !== String(id));
        Store.savePendingMovies(pending);
        // Remove from approved if live
        const live = Store.getMovies().filter(m => String(m.id) !== String(id));
        Store.saveMovies(live);
    }

    if (window.API) {
        try {
            await API.remove("movies", id);
        } catch (_) {}
    }

    movies = movies.filter(m => String(m.id) !== String(id));
    saveMovies();
    renderMovies();
}

// Search and filter listeners
const sInput = document.getElementById("searchMovie");
const fInput = document.getElementById("statusFilter");
if (sInput) sInput.addEventListener("input", renderMovies);
if (fInput) fInput.addEventListener("change", renderMovies);

// Sync with API if available
if (window.API) {
    API.get("movies").then(res => {
        if (Array.isArray(res) && res.length > 0 && window.Store) {
            Store.saveMovies(res);
            renderMovies();
        }
    }).catch(() => {});
}

// Initial render
document.addEventListener("DOMContentLoaded", renderMovies);
renderMovies();
