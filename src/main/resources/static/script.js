
// Enchanted Library

const $ = id => document.getElementById(id);

let books = [];
let categories = [];
let editId = null;
let favoritesOnly = false;
let busy = false;
let toastTimer;

const saveButton = document.querySelector(
    '#bookForm button[type="submit"]'
);

const statusLabels = {
    WANT_TO_READ: "Want to read",
    READING: "Reading",
    COMPLETED: "Completed"
};

const statusIcons = {
    WANT_TO_READ: "☾",
    READING: "✧",
    COMPLETED: "✓"
};

// Local storage

function readLocal(key, fallback) {
    try {
        return JSON.parse(
            localStorage.getItem("enchanted-" + key)
        ) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveLocal(key, value) {
    try {
        localStorage.setItem(
            "enchanted-" + key,
            JSON.stringify(value)
        );
    } catch {
        showMessage("Could not save browser settings.", true);
    }
}

let favorites = readLocal("favorites", {});
let ratings = readLocal("ratings", {});
let readingGoal = Number(readLocal("goal", 12));

if (!favorites || typeof favorites !== "object") {
    favorites = {};
}

if (!ratings || typeof ratings !== "object") {
    ratings = {};
}

if (
    !Number.isInteger(readingGoal) ||
    readingGoal < 1 ||
    readingGoal > 10000
) {
    readingGoal = 12;
}

// API requests

async function api(path, options = {}) {
    let response;

    try {
        response = await fetch("/api" + path, options);
    } catch {
        throw new Error(
            "Backend unavailable. Please start the server."
        );
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        throw new Error(
            error.message ||
            "Request failed: " + response.status
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Helper functions

function element(tag, className, text) {
    const el = document.createElement(tag);

    el.className = className || "";

    if (text !== undefined) {
        el.textContent = text;
    }

    return el;
}

function createButton(text, className, action) {
    const button = element("button", className, text);

    button.type = "button";
    button.onclick = action;

    return button;
}

function showToast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $("toast").classList.remove("show");
    }, 3500);
}

function showMessage(text, error = false) {
    $("message").textContent = text;

    $("message").className = error
        ? "error"
        : "success";

    showToast(text);
}

// Load data from Spring Boot

async function loadData() {
    try {
        const result = await Promise.all([
            api("/books"),
            api("/categories")
        ]);

        books = result[0];
        categories = result[1];

        loadCategories();
        renderBooks();
        updateStatistics();

        return true;

    } catch (error) {
        showMessage(error.message, true);
        return false;
    }
}

// Categories

function loadCategories() {
    const previousCategory = $("category").value;
    const previousFilter = $("filterCategory").value;

    $("category").replaceChildren();
    $("filterCategory").replaceChildren();

    $("filterCategory").add(
        new Option("All genres", "ALL")
    );

    categories.forEach(category => {
        $("category").add(
            new Option(category.name, category.id)
        );

        $("filterCategory").add(
            new Option(category.name, category.id)
        );
    });

    if (categories.some(c => String(c.id) === previousCategory)) {
        $("category").value = previousCategory;
    }

    if (categories.some(c => String(c.id) === previousFilter)) {
        $("filterCategory").value = previousFilter;
    }
}

// Reading statistics

function updateStatistics() {
    const total = books.length;

    const planned = books.filter(
        book => book.status === "WANT_TO_READ"
    ).length;

    const reading = books.filter(
        book => book.status === "READING"
    ).length;

    const completed = books.filter(
        book => book.status === "COMPLETED"
    ).length;

    const stats = [
        ["✦", total, "Total Books"],
        ["☾", planned, "Want to Read"],
        ["✧", reading, "Reading"],
        ["✓", completed, "Completed"]
    ];

    $("summary").replaceChildren();

    stats.forEach(([icon, value, label]) => {

        const card = element("div", "stat-card");

        card.append(
            element("span", "stat-icon", icon),
            element("strong", "stat-value", value),
            element("span", "stat-label", label)
        );

        $("summary").append(card);

    });

    const percent = total
        ? Math.round(completed / total * 100)
        : 0;

    $("progressPercent").textContent = percent + "%";
    $("progressBar").style.width = percent + "%";

    renderChart(total, planned, reading, completed);

    updateGoal();
}

// Statistics chart

function renderChart(total, planned, reading, completed) {
    $("readingChart").replaceChildren();

    const data = [
        ["Want to read", planned],
        ["Reading", reading],
        ["Completed", completed]
    ];

    data.forEach(([label, value]) => {

        const row = element("div", "chart-row");

        const track = element("div", "chart-track");
        const fill = element("div", "chart-fill");

        fill.style.width = total
            ? value / total * 100 + "%"
            : "0%";

        track.append(fill);

        row.append(
            element("span", "chart-label", label),
            track,
            element("span", "chart-value", value)
        );

        $("readingChart").append(row);

    });
}

// Search, filters and sorting

function getFilteredBooks() {
    const search = $("search").value.trim().toLowerCase();
    const category = $("filterCategory").value;
    const status = $("filterStatus").value;
    const sort = $("sortBooks").value;

    let result = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search);

        const matchesCategory =
            category === "ALL" ||
            String(book.category.id) === category;

        const matchesStatus =
            status === "ALL" ||
            book.status === status;

        const matchesFavorites =
            !favoritesOnly || favorites[book.id];

        return matchesSearch &&
               matchesCategory &&
               matchesStatus &&
               matchesFavorites;

    });

    switch (sort) {

        case "TITLE_ASC":
            result.sort((a, b) =>
                a.title.localeCompare(b.title)
            );
            break;

        case "TITLE_DESC":
            result.sort((a, b) =>
                b.title.localeCompare(a.title)
            );
            break;

        case "AUTHOR":
            result.sort((a, b) =>
                a.author.localeCompare(b.author)
            );
            break;

        case "RATING":
            result.sort((a, b) =>
                (ratings[b.id] || 0) -
                (ratings[a.id] || 0)
            );
            break;

        default:
            result.sort((a, b) => b.id - a.id);
    }

    return result;
}

// Book cover decorations

function getBookIcon(category) {
    const icons = {
        Fantasy: "☾",
        Romance: "❧",
        Mystery: "✦",
        Classic: "♜",
        Fiction: "✧",
        "Non-fiction": "❖",
        Adventure: "⚜",
        History: "⌛",
        Horror: "☽",
        "Science Fiction": "✷"
    };

    return icons[category] || "✧";
}

// Display book cards

function renderBooks() {
    const filteredBooks = getFilteredBooks();

    $("books").replaceChildren();

    $("bookCount").textContent =
        `Showing ${filteredBooks.length} of ${books.length} books`;

    $("emptyState").hidden = filteredBooks.length !== 0;

    filteredBooks.forEach(book => {

        const card = element("article", "book-card");

        // Cover

        const cover = element("div", "book-cover");

        cover.dataset.genre = book.category.name;

        cover.append(
            element(
                "div",
                "book-symbol",
                getBookIcon(book.category.name)
            ),

            element("div", "cover-title", book.title),

            element("div", "cover-author", book.author)
        );

        // Favorite button

        const favoriteButton = createButton(
            favorites[book.id] ? "♥" : "♡",

            "favorite-btn" +
            (favorites[book.id] ? " active" : ""),

            () => toggleFavorite(book.id)
        );

        favoriteButton.setAttribute(
            "aria-label",
            "Favorite " + book.title
        );

        favoriteButton.setAttribute(
            "aria-pressed",
            String(Boolean(favorites[book.id]))
        );

        cover.append(favoriteButton);

        // Book information

        const info = element("div", "book-info");

        info.append(
            element("h3", "", book.title),
            element("p", "book-author", book.author),
            element("p", "book-category", book.category.name)
        );

        const meta = element("div", "book-meta");

        meta.append(
            element(
                "span",
                "status " + book.status,
                statusIcons[book.status] + " " +
                statusLabels[book.status]
            )
        );

        info.append(meta);

        // Star rating

        const rating = element("div", "rating");

        for (let i = 1; i <= 5; i++) {

            const selected = (ratings[book.id] || 0) >= i;

            const star = createButton(
                selected ? "★" : "☆",

                "star" + (selected ? " active" : ""),

                () => setRating(book.id, i)
            );

            star.setAttribute(
                "aria-label",
                `Rate ${book.title} ${i} out of 5`
            );

            star.setAttribute(
                "aria-pressed",
                String(ratings[book.id] === i)
            );

            rating.append(star);
        }

        info.append(rating);

        // Edit and delete buttons

        const actions = element("div", "book-actions");

        actions.append(
            createButton(
                "Edit",
                "edit-btn",
                () => editBook(book)
            ),

            createButton(
                "Delete",
                "delete-btn",
                () => deleteBook(book)
            )
        );

        card.append(cover, info, actions);

        $("books").append(card);

    });
}

// Add or update book

$("bookForm").addEventListener("submit", async event => {

    event.preventDefault();

    if (busy) return;

    const data = {
        title: $("title").value.trim(),
        author: $("author").value.trim(),
        categoryId: Number($("category").value),
        status: $("status").value
    };

    if (!data.title || !data.author || !data.categoryId) {

        showMessage(
            "Please complete all required fields.",
            true
        );

        return;
    }

    const isEditing = editId !== null;

    busy = true;
    saveButton.disabled = true;

    try {

        await api(
            isEditing ? "/books/" + editId : "/books",

            {
                method: isEditing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(data)
            }
        );

        resetForm();

        if (await loadData()) {

            showMessage(
                isEditing
                    ? "✦ Your book has been updated!"
                    : "✦ A new story joins your library!"
            );

        }

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        busy = false;
        saveButton.disabled = false;
    }

});

// Edit book

function editBook(book) {
    if (busy) return;

    editId = book.id;

    $("title").value = book.title;
    $("author").value = book.author;
    $("category").value = book.category.id;
    $("status").value = book.status;

    $("formTitle").textContent = "✧ Edit Your Book";

    saveButton.textContent = "Save Changes";

    $("cancel").hidden = false;

    $("addBook").scrollIntoView({
        behavior: "smooth"
    });

    $("title").focus({
        preventScroll: true
    });
}

// Reset form

function resetForm() {
    editId = null;

    $("bookForm").reset();

    $("formTitle").textContent = "✧ Add a Book";

    saveButton.textContent = "✦ Save Book";

    $("cancel").hidden = true;
}

$("cancel").onclick = () => {
    if (!busy) {
        resetForm();
    }
};

// Delete book

async function deleteBook(book) {
    if (busy) return;

    if (!confirm(
        `Remove "${book.title}" from your library?`
    )) {
        return;
    }

    busy = true;

    try {

        await api("/books/" + book.id, {
            method: "DELETE"
        });

        delete favorites[book.id];
        delete ratings[book.id];

        saveLocal("favorites", favorites);
        saveLocal("ratings", ratings);

        if (editId === book.id) {
            resetForm();
        }

        if (await loadData()) {
            showMessage("Book removed from your library.");
        }

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        busy = false;
    }
}

// Favorite books

function toggleFavorite(id) {
    favorites[id] = !favorites[id];

    saveLocal("favorites", favorites);

    renderBooks();

    showToast(
        favorites[id]
            ? "♡ Added to your favorites!"
            : "Removed from favorites."
    );
}

$("favoritesOnly").onclick = () => {

    favoritesOnly = !favoritesOnly;

    $("favoritesOnly").classList.toggle(
        "active",
        favoritesOnly
    );

    $("favoritesOnly").setAttribute(
        "aria-pressed",
        String(favoritesOnly)
    );

    $("favoritesOnly").textContent =
        favoritesOnly ? "♥ Favorites" : "♡ Favorites";

    renderBooks();
};

// Book ratings

function setRating(id, rating) {
    ratings[id] = rating;

    saveLocal("ratings", ratings);

    renderBooks();

    showToast(
        `✦ Rated ${rating} out of 5 stars!`
    );
}

// Reading goal

$("readingGoal").value = readingGoal;

function updateGoal() {
    const completed = books.filter(
        book => book.status === "COMPLETED"
    ).length;

    const percent = Math.round(
        completed / readingGoal * 100
    );

    $("goalText").textContent =
        `${completed} of ${readingGoal} books completed — ${percent}%`;

    $("goalProgress").style.width =
        Math.min(percent, 100) + "%";

    if (completed >= readingGoal) {
        $("goalText").textContent +=
            " ✦ Your reading goal is complete!";
    }
}

$("saveGoal").onclick = () => {

    const goal = Number($("readingGoal").value);

    if (
        !Number.isInteger(goal) ||
        goal < 1 ||
        goal > 10000
    ) {
        showToast(
            "Enter a whole number between 1 and 10000."
        );

        return;
    }

    readingGoal = goal;

    saveLocal("goal", readingGoal);

    updateGoal();

    showToast("✦ Your reading goal has been saved!");
};

// Inspirational quotes

const quotes = [
    "A new world begins with the turn of a page.",
    "Every book is a doorway to another world.",
    "A new adventure begins with a single page.",
    "Your imagination is the key to hidden kingdoms.",
    "Among the pages, ordinary moments become magical.",
    "Every story leaves a little stardust behind.",
    "A library is a garden where stories bloom.",
    "Let your curiosity guide you through unknown worlds.",
    "Some journeys begin without leaving your room.",
    "The next chapter is waiting for you."
];

let quoteIndex = 0;

$("newQuote").onclick = () => {

    quoteIndex = (quoteIndex + 1) % quotes.length;

    $("dailyQuote").textContent = quotes[quoteIndex];
};

// Filter events

$("search").addEventListener("input", renderBooks);

$("filterCategory").addEventListener(
    "change",
    renderBooks
);

$("filterStatus").addEventListener(
    "change",
    renderBooks
);

$("sortBooks").addEventListener(
    "change",
    renderBooks
);

// Refresh data

$("refresh").onclick = async () => {

    if (busy) return;

    busy = true;

    try {
        if (await loadData()) {
            showToast("✦ Your library has been refreshed!");
        }
    } finally {
        busy = false;
    }
};

// Start application

loadData();