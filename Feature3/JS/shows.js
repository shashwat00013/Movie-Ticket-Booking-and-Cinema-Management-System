// ===================================
// CINEBOOK VENDOR SHOW MANAGEMENT
// Connected to shared Store (data.js) & API
// ===================================

const showGrid = document.getElementById("showGrid");
const addShowBtn = document.getElementById("addShowBtn");
const searchShow = document.getElementById("searchShow");
const screenFilter = document.getElementById("screenFilter");

let shows = JSON.parse(localStorage.getItem("cinebookShows")) || [];

function saveShows() {
    localStorage.setItem("cinebookShows", JSON.stringify(shows));
}

function getMovieName(movie) {
    return (movie && (movie.name || movie.title || movie.movieName)) || "";
}

function getScreenName(screen) {
    return (screen && (screen.name || screen.screenName)) || "";
}

// Always pull live movies from shared Store (approved + pending) and cinebookMovies
function getAvailableMovies() {
    let list = [];
    if (window.Store) {
        if (typeof Store.getVendorMovies === "function") {
            list = list.concat(Store.getVendorMovies());
        } else if (typeof Store.getMovies === "function") {
            list = list.concat(Store.getMovies());
        }
    }
    const legacy = JSON.parse(localStorage.getItem("cinebookMovies") || "[]");
    list = list.concat(legacy);

    // Deduplicate by lowercase title
    const seen = new Set();
    return list.filter(m => {
        const name = getMovieName(m).trim();
        if (!name) return false;
        const key = name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

// Always pull live screens from cinebookScreens (and fall back to defaults if never visited screens.html)
function getAvailableScreens() {
    let list = JSON.parse(localStorage.getItem("cinebookScreens") || "null");
    if (!Array.isArray(list) || list.length === 0) {
        list = [
            { id: 1, name: "Screen 1", theatre: "PVR Cinemas", seats: 200, category: "Gold / Silver", status: "Active" },
            { id: 2, name: "Screen 2", theatre: "PVR Cinemas", seats: 150, category: "Silver", status: "Active" },
            { id: 3, name: "Screen 3", theatre: "INOX Cinemas", seats: 140, category: "Gold", status: "Active" }
        ];
        localStorage.setItem("cinebookScreens", JSON.stringify(list));
    }
    return list;
}

// SCREEN FILTER
function loadScreenFilter() {
    if (!screenFilter) return;
    const screens = getAvailableScreens();
    screenFilter.innerHTML = '<option value="all">All Screens</option>';

    const seen = new Set();
    screens.forEach(screen => {
        const name = getScreenName(screen).trim();
        if (!name || seen.has(name.toLowerCase())) return;
        seen.add(name.toLowerCase());

        const option = document.createElement("option");
        option.value = name;
        option.textContent = screen.theatre ? `${name} (${screen.theatre})` : name;
        screenFilter.appendChild(option);
    });
}

// RENDER SHOWS
function renderShows() {
    if (!showGrid) return;
    showGrid.innerHTML = "";

    const today = new Date().toLocaleDateString("en-CA");

    const search = searchShow ? searchShow.value.toLowerCase().trim() : "";
    const filter = screenFilter ? screenFilter.value : "all";

    const filteredShows = shows.filter(show =>
        (show.movie || "").toLowerCase().includes(search) ||
        (show.screen || "").toLowerCase().includes(search)
    ).filter(show =>
        filter === "all" || (show.screen || "").toLowerCase() === filter.toLowerCase()
    );

    const totalEl = document.getElementById("totalShows");
    const todayEl = document.getElementById("todayShows");
    const upcomingEl = document.getElementById("upcomingShows");

    if (totalEl) totalEl.textContent = shows.length;
    if (todayEl) todayEl.textContent = shows.filter(show => show.date === today).length;
    if (upcomingEl) upcomingEl.textContent = shows.filter(show => show.date > today).length;

    if (filteredShows.length === 0) {
        showGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:2rem;color:#aaaab8;">No shows scheduled yet. Click <strong>+ Add Show</strong> above to schedule a movie show!</p>`;
        return;
    }

    filteredShows.forEach(show => {
        const card = document.createElement("div");
        card.className = "show-card";

        card.innerHTML = `
            <div class="show-icon">🎬</div>
            <h3>${show.movie}</h3>
            <p>Screen: ${show.screen}</p>
            <p>Date: ${show.date}</p>
            <p>Time: ${show.time}</p>
            <p>Ticket Price: ₹${show.price}</p>
            <span class="status">${show.status || "Scheduled"}</span>

            <div class="show-actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", () => {
            editShow(show.id);
        });

        card.querySelector(".delete-btn").addEventListener("click", () => {
            deleteShow(show.id);
        });

        showGrid.appendChild(card);
    });
}

// ADD SHOW
if (addShowBtn) {
    addShowBtn.addEventListener("click", async function() {
        const currentMovies = getAvailableMovies();
        const currentScreens = getAvailableScreens();

        if (currentMovies.length === 0) {
            alert("Please add a movie first from the Movies tab.");
            return;
        }

        if (currentScreens.length === 0) {
            alert("Please add a screen first from the Screens tab.");
            return;
        }

        const movieNames = currentMovies.map(getMovieName).filter(Boolean);
        const screenNames = [...new Set(currentScreens.map(getScreenName).filter(Boolean))];
        const today = new Date().toLocaleDateString("en-CA");

        const movieInput = prompt(
            "Enter Movie Name:\nAvailable: " + movieNames.join(", "),
            movieNames[0] || ""
        );
        if (movieInput === null || !movieInput.trim()) return;

        const matchedMovie = movieNames.find(
            name => name.toLowerCase() === movieInput.trim().toLowerCase()
        );
        if (!matchedMovie) {
            alert("Please enter a valid movie from your movie list:\n" + movieNames.join(", "));
            return;
        }

        const screenInput = prompt(
            "Enter Screen Name:\nAvailable: " + screenNames.join(", "),
            screenNames[0] || ""
        );
        if (screenInput === null || !screenInput.trim()) return;

        const matchedScreen = screenNames.find(
            name => name.toLowerCase() === screenInput.trim().toLowerCase()
        );
        if (!matchedScreen) {
            alert("Please enter a valid screen from your screen list:\n" + screenNames.join(", "));
            return;
        }

        const date = prompt("Enter show date (YYYY-MM-DD):", today);
        if (date === null) return;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
            alert("Please enter date in YYYY-MM-DD format.");
            return;
        }

        const time = prompt("Enter show time (e.g. 10:00 AM):", "06:00 PM");
        if (time === null || !time.trim()) return;

        const priceInput = prompt("Enter ticket price (in ₹):", "250");
        if (priceInput === null) return;
        const price = Number(priceInput.trim());

        if (!Number.isFinite(price) || price <= 0) {
            alert("Please enter a valid ticket price.");
            return;
        }

        const newShow = {
            id: Date.now(),
            movie: matchedMovie,
            screen: matchedScreen,
            date: date.trim(),
            time: time.trim(),
            price,
            status: "Scheduled"
        };

        if (window.API) {
            try {
                await API.create("shows", newShow);
            } catch (err) {
                console.warn("[API] Backend offline, show saved locally:", err);
            }
        }

        shows.push(newShow);
        saveShows();
        loadScreenFilter();
        renderShows();
    });
}

// EDIT SHOW
async function editShow(id) {
    const show = shows.find(item => String(item.id) === String(id));
    if (!show) return;

    const date = prompt("Enter new date (YYYY-MM-DD):", show.date);
    if (date === null) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
        alert("Please enter date in YYYY-MM-DD format.");
        return;
    }

    const time = prompt("Enter new show time:", show.time);
    if (time === null || !time.trim()) return;

    const priceInput = prompt("Enter new ticket price:", show.price);
    if (priceInput === null) return;
    const price = Number(priceInput.trim());

    if (!Number.isFinite(price) || price <= 0) {
        alert("Enter a valid ticket price.");
        return;
    }

    show.date = date.trim();
    show.time = time.trim();
    show.price = price;

    if (window.API) {
        try {
            await API.put("shows", id, show);
        } catch (err) {
            console.warn("[API] Backend offline, show updated locally:", err);
        }
    }

    saveShows();
    renderShows();
}

// DELETE SHOW
async function deleteShow(id) {
    if (!confirm("Are you sure you want to delete this show?")) return;

    if (window.API) {
        try {
            await API.remove("shows", id);
        } catch (err) {
            console.warn("[API] Backend offline, show removed locally:", err);
        }
    }

    shows = shows.filter(show => String(show.id) !== String(id));
    saveShows();
    renderShows();
}

// SEARCH AND FILTER
if (searchShow) searchShow.addEventListener("input", renderShows);
if (screenFilter) screenFilter.addEventListener("change", renderShows);

loadScreenFilter();

// SYNC FROM API
if (window.API) {
    API.get("shows").then(res => {
        if (Array.isArray(res) && res.length > 0) {
            shows = res;
            saveShows();
            renderShows();
        }
    }).catch(() => { /* fallback */ });
}

renderShows();
