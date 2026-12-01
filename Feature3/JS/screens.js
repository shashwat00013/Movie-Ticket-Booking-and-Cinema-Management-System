// SCREEN MANAGEMENT
let screens = JSON.parse(localStorage.getItem("cinebookScreens")) || [
    {
        id: 1,
        name: "Screen 1",
        theatre: "PVR Cinemas",
        seats: 200,
        category: "Gold / Silver",
        status: "Active"
    },
    {
        id: 2,
        name: "Screen 2",
        theatre: "PVR Cinemas",
        seats: 150,
        category: "Silver",
        status: "Active"
    },
    {
        id: 3,
        name: "Screen 1",
        theatre: "INOX Cinemas",
        seats: 140,
        category: "Gold",
        status: "Active"
    }
];
const screenGrid = document.getElementById("screenGrid");
function saveScreens() {
    localStorage.setItem("cinebookScreens", JSON.stringify(screens));
}
if (!localStorage.getItem("cinebookScreens")) {
    saveScreens();
}
function renderScreens() {
    screenGrid.innerHTML = "";
    const search = document.getElementById("searchScreen").value.toLowerCase();
    const filter = document.getElementById("theatreFilter").value;
    const filteredScreens = screens.filter(screen =>
        (screen.name.toLowerCase().includes(search) ||
         screen.theatre.toLowerCase().includes(search)) &&
        (filter === "all" || screen.theatre === filter)
    );

    filteredScreens.forEach(screen => {
        const card = document.createElement("div");
        card.className = "screen-card";

        card.innerHTML = `
            <div class="screen-top">
                <div class="screen-icon">🎬</div>
                <span class="status">${screen.status}</span>
            </div>

            <h3>${screen.name}</h3>
            <p>${screen.theatre}</p>

            <div class="screen-details">
                <span>${screen.seats} Seats</span>
                <span>${screen.category}</span>
            </div>

            <div class="screen-actions">
                <button class="edit-btn" onclick="editScreen(${screen.id})">Edit</button>
                <button class="delete-btn" onclick="deleteScreen(${screen.id})">Delete</button>
            </div>
        `;

        screenGrid.appendChild(card);
    });

    document.getElementById("totalScreens").textContent = screens.length;

    document.getElementById("totalSeats").textContent =
        screens.reduce((total, screen) => total + screen.seats, 0);

    document.getElementById("activeScreens").textContent =
        screens.filter(screen => screen.status === "Active").length;
}

// ADD SCREEN
document.getElementById("addScreenBtn").addEventListener("click", async function() {
    const theatre = prompt("Enter Theatre Name (PVR Cinemas / INOX Cinemas):");
    if (!theatre) return;

    const name = prompt("Enter Screen Name:");
    if (!name) return;

    const seats = Number(prompt("Enter Total Seats:"));
    if (!Number.isInteger(seats) || seats <= 0) {
        alert("Please enter a valid seat number.");
        return;
    }

    const category = prompt("Enter Category (Gold / Silver):");
    if (!category) return;

    const newScreen = {
        id: Date.now(),
        name: name,
        theatre: theatre,
        seats: seats,
        category: category,
        status: "Active"
    };

    if (window.API) {
        try {
            await API.create("screens", newScreen);
        } catch (err) {
            console.warn("[API] Backend offline, screen saved locally:", err);
        }
    }

    screens.push(newScreen);
    saveScreens();
    renderScreens();
});

// EDIT SCREEN
async function editScreen(id) {
    const screen = screens.find(item => item.id === id);

    const name = prompt("Enter new Screen Name:", screen.name);
    if (!name) return;

    const seats = Number(prompt("Enter new Seat Count:", screen.seats));

    if (!Number.isInteger(seats) || seats <= 0) {
        alert("Invalid seat count.");
        return;
    }

    screen.name = name;
    screen.seats = seats;

    if (window.API) {
        try {
            await API.put("screens", id, screen);
        } catch (err) {
            console.warn("[API] Backend offline, screen updated locally:", err);
        }
    }

    saveScreens();
    renderScreens();
}

// DELETE SCREEN
async function deleteScreen(id) {
    if (confirm("Are you sure you want to delete this screen?")) {
        if (window.API) {
            try {
                await API.remove("screens", id);
            } catch (err) {
                console.warn("[API] Backend offline, screen removed locally:", err);
            }
        }
        screens = screens.filter(screen => screen.id !== id);
        saveScreens();
        renderScreens();
    }
}

// POPULATE THEATRES FROM STORE
function populateTheatres() {
    const filterEl = document.getElementById("theatreFilter");
    if (!filterEl || !window.Store) return;
    const storeTheaters = Store.getTheaters();
    if (storeTheaters.length > 0) {
        filterEl.innerHTML = '<option value="all">All Theatres</option>';
        storeTheaters.forEach(t => {
            const opt = document.createElement("option");
            opt.value = t.name;
            opt.textContent = `${t.name} (${t.city || ''})`;
            filterEl.appendChild(opt);
        });
    }
}

// SEARCH
document.getElementById("searchScreen").addEventListener("input", renderScreens);

// THEATRE FILTER
document.getElementById("theatreFilter").addEventListener("change", renderScreens);

// SYNC FROM API
if (window.API) {
    API.get("screens").then(res => {
        if (Array.isArray(res) && res.length > 0) {
            screens = res;
            saveScreens();
            renderScreens();
        }
    }).catch(() => { /* fallback */ });
}

// INITIAL DISPLAY
populateTheatres();
renderScreens();
