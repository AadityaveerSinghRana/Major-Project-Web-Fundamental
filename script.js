let artworksData = [];
let currentGenre = "All";
let selectedArtworkId = null;

const landingEl = document.getElementById("landing");
const genreGridEl = document.getElementById("genreGrid");
const allPaintingsBtnEl = document.getElementById("allPaintingsBtn");
const allPaintingsCountEl = document.getElementById("allPaintingsCount");
const landingStatusEl = document.getElementById("landingStatus");
const exhibitionEl = document.getElementById("exhibition");
const genreTitleEl = document.getElementById("genreTitle");
const galleryEl = document.getElementById("gallery");
const searchInputEl = document.getElementById("searchInput");
const sortSelectEl = document.getElementById("sortSelect");
const totalLikesEl = document.getElementById("totalLikes");
const statusMessageEl = document.getElementById("statusMessage");
const detailsBoxEl = document.getElementById("detailsBox");
const detailsContentEl = document.getElementById("detailsContent");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");
const backBtn = document.getElementById("backBtn");
const logoEl = document.getElementById("logo");
const audioEl = document.getElementById("exhibitionAudio");
const audioToggleBtn = document.getElementById("audioToggleBtn");

// 1. Fetch JSON with async/await
async function loadArtworks() {
    try {
        const response = await fetch("file.json");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();

        // map(): add a liked flag to every record
        artworksData = data.map((art) => ({ ...art, likedByUser: false }));

        updateTotalLikes();
        buildGenreCards();
    } catch (error) {
        console.error("Failed to load file.json:", error);
        landingStatusEl.textContent = "Unable to load photos. Run the page with a local server (e.g. VS Code Live Server) and check that file.json exists.";
        landingStatusEl.classList.remove("hidden");
    }
}

// 2. arrangin all cards in a grid with 5 per row, and a fade-in animation
function buildGenreCards() {
        const genres = [...new Set(artworksData.map((art) => art.genre))];

    genreGridEl.innerHTML = "";
    allPaintingsCountEl.textContent = `${artworksData.length} artworks`;

    for (let offset = 0; offset < genres.length; offset += 5) {
        const row = document.createElement("div");
        row.className = "genre-row";

        genres.slice(offset, offset + 5).forEach((genre, index) => {
            const photos = artworksData.filter((art) => art.genre === genre);
            const node = document.createElement("div");
            node.className = "genre-node";

            const card = document.createElement("figure");
            card.className = "genre-card fade-in";
            card.style.animationDelay = `${Math.min(offset + index, 10) * 50}ms`;
            card.innerHTML = `
                <img src="${photos[0].image}" alt="${genre} cover" loading="lazy">
                <figcaption>${genre}<small>${photos.length} artworks</small></figcaption>
            `;
            card.addEventListener("click", () => openGenre(genre));
            node.appendChild(card);
            row.appendChild(node);
        });

        genreGridEl.appendChild(row);
    }
}

function openGenre(genre) {
    currentGenre = genre;
    genreTitleEl.textContent = genre === "All" ? "All paintings" : genre;
    searchInputEl.value = "";
    sortSelectEl.value = "default";
    landingEl.classList.add("hidden");
    exhibitionEl.classList.remove("hidden");
    window.scrollTo(0, 0);
    renderFilteredAndSorted();
    audioEl.play().catch(() => {}); // a click is a user gesture, so the browser allows this
}

function showLanding() {
    exhibitionEl.classList.add("hidden");
    landingEl.classList.remove("hidden");
}

// 3. Total likes with reduce()
function updateTotalLikes() {
    totalLikesEl.textContent = artworksData.reduce((sum, item) => sum + item.likes, 0);
}

// 4. Genre + search filter(), then sort()
function renderFilteredAndSorted() {
    const query = searchInputEl.value.trim().toLowerCase();
    const sortBy = sortSelectEl.value;

    let processed = artworksData
        .filter((art) => currentGenre === "All" || art.genre === currentGenre)
        .filter((art) =>
            art.title.toLowerCase().includes(query) ||
            art.artist.toLowerCase().includes(query) ||
            art.medium.toLowerCase().includes(query)
        );

    if (sortBy === "year-desc") {
        processed = [...processed].sort((a, b) => b.year - a.year);
    } else if (sortBy === "artist-asc") {
        processed = [...processed].sort((a, b) => a.artist.localeCompare(b.artist));
    }

    displayArtworks(processed);
}

// 5. Build pins with <figure> and <figcaption>
function displayArtworks(list) {
    galleryEl.innerHTML = "";
    // show a status message when no records are found while searching, and hide it when there are results
    if (list.length === 0) {
        showStatus("No records found");
        return;
    }
    hideStatus();

    list.forEach((art, index) => {
        const figure = document.createElement("figure");
        figure.className = "pin fade-in";
        figure.style.animationDelay = `${Math.min(index, 10) * 50}ms`;
        figure.innerHTML = `
            <img src="${art.image}" alt="${art.title} by ${art.artist}" loading="lazy">
            <button type="button" class="like-button ${art.likedByUser ? "liked" : ""}"
                aria-label="${art.likedByUser ? "Unlike" : "Like"} ${art.title}"
                aria-pressed="${art.likedByUser}">
                ♥ <span class="like-count">${art.likes}</span>
            </button>
            <figcaption>
                <h3>${art.title}</h3>
                <p>${art.artist} · ${art.year}</p>
            </figcaption>
        `;
//click on heart why doesnt whole screen show up toggle wala
        const likeButton = figure.querySelector(".like-button");
        likeButton.addEventListener("click", (event) => {
            event.stopPropagation();
            toggleArtworkLike(art, likeButton);
        });
        //click anywhere on the card to show details, but wait a bit to see if it's a double-click

        let clickTimer;
        figure.addEventListener("click", () => {
            clearTimeout(clickTimer);
            clickTimer = setTimeout(() => showArtworkDetails(art), 250);
        });
        //double click to like
        figure.addEventListener("dblclick", () => {
            clearTimeout(clickTimer);
            setArtworkLiked(art, likeButton, true);
        });
//stick on page
        galleryEl.appendChild(figure);
    });
}

// 6. Details box
function showArtworkDetails(art) {
    selectedArtworkId = art.id;
    detailsContentEl.innerHTML = `
        <img src="${art.image}" alt="${art.title}">
        <div class="details-meta">
            <h3>${art.title} (${art.year})</h3>
            <p><strong>Photographer:</strong> ${art.artist}</p>
            <p><strong>Genre:</strong> ${art.genre}</p>
            <p><strong>Medium:</strong> ${art.medium}</p>
            <p><strong>About:</strong> ${art.description}</p>
            <p><strong>Likes:</strong> ♥️ ${art.likes}</p>
        </div>
    `;
    detailsContentEl.style.display = "contents";
    detailsBoxEl.classList.remove("hidden");
}

function closeDetails() {
    detailsBoxEl.classList.add("hidden");
    selectedArtworkId = null;
}

// Toggle a like with one click and keep the displayed totals in sync.
function toggleArtworkLike(artwork, button) {
    setArtworkLiked(artwork, button, !artwork.likedByUser);
}

function setArtworkLiked(artwork, button, liked) {
    if (artwork.likedByUser === liked) return;
//like and unlike button toggle
    artwork.likedByUser = liked;
    artwork.likes += liked ? 1 : -1;
    //takes on/off liked sticekr 
    button.classList.toggle("liked", liked);
    //tells helper tools button pressed or not,like or unlike
    button.setAttribute("aria-pressed", String(liked));
    button.setAttribute("aria-label", `${liked ? "Unlike" : "Like"} ${artwork.title}`);
    button.querySelector(".like-count").textContent = artwork.likes;
    //update total likes in the footer
    updateTotalLikes();
}
    // show a status message when no records are found, and hide it when there are results
    function showStatus(msg) {
        statusMessageEl.textContent = msg;
        statusMessageEl.classList.remove("hidden");
    }

    function hideStatus() {
        statusMessageEl.classList.add("hidden");
    }

// all painting page
allPaintingsBtnEl.addEventListener("click", () => openGenre("All"));
// search 
searchInputEl.addEventListener("input", renderFilteredAndSorted);
//sort
sortSelectEl.addEventListener("change", renderFilteredAndSorted);
//going back to landing page
backBtn.addEventListener("click", showLanding);
//logos and close buttons
logoEl.addEventListener("click", (e) => { e.preventDefault(); showLanding(); });
//close detail if pressed outside the content or on the close button, or if Escape is pressed
closeDetailsBtn.addEventListener("click", closeDetails);
detailsBoxEl.addEventListener("click", (e) => { if (e.target === detailsBoxEl) closeDetails(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDetails(); });

// Audio play() / pause()
audioToggleBtn.addEventListener("click", () => {
    if (audioEl.paused) audioEl.play();
    else audioEl.pause();
});
audioEl.addEventListener("play", () => { audioToggleBtn.textContent = "Pause Ambient Music"; });
audioEl.addEventListener("pause", () => { audioToggleBtn.textContent = "Play Ambient Music"; });

loadArtworks();