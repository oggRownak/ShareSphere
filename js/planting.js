// planting.js — safely coexists with book.js by scoping to #flower section
function loadPlanting() {
    // Scope to the Flower Planting section only
    const section = document.getElementById("flower");
    if (!section) return; // If this page/section isn't present, do nothing

    const postsGrid = section.querySelector("#postsGrid");
    const detailView = section.querySelector("#postDetailViewp"); // matches your HTML
    const detailedPostContent = section.querySelector("#detailedPostContentp");
    const backButton = section.querySelector("#backButton");
    const heading = section.querySelector("#postsHeading");

    // Optional: set heading text for this section only
    if (heading) heading.textContent = "Flower Planting";

    // Pull plants list
    const plants = JSON.parse(localStorage.getItem("plants")) || [];

    // Render empty state within this section only
    if (postsGrid) {
        postsGrid.innerHTML = plants.length === 0 ? "<p>No planting posts available.</p>" : "";
    }

    // Get logged-in user info
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
    const userEmail = loggedInUser ? loggedInUser.email : null;

    // Load favourites for plants (per-user map) once
    let favouritesData = JSON.parse(localStorage.getItem("favourites-plants") || "{}");
    if (!favouritesData || typeof favouritesData !== "object") favouritesData = {};
    let userFavourites = userEmail ? (Array.isArray(favouritesData[userEmail]) ? favouritesData[userEmail] : []) : [];

    // Helper to build a stable ID if plant.id is missing
    const getPlantId = (plant) => {
        if (plant && plant.id != null) return String(plant.id);
        const name = (plant?.name || "").trim();
        const category = (plant?.category || "").trim();
        return `${name}|${category}` || Math.random().toString(36).slice(2);
    };

    plants.forEach((plant) => {
        // Safe ID
        const plantId = getPlantId(plant);

        // Card
        const card = document.createElement("div");
        card.className = "post-card";

        // Is this plant already favourited by current user?
        const isFavourite = userFavourites.some(f => String(f.id) === plantId);

        // Count how many users have favourited this plant
        let favCount = 0;
        Object.values(favouritesData).forEach(userFavs => {
            if (Array.isArray(userFavs) && userFavs.some(f => String(f.id) === plantId)) {
                favCount++;
            }
        });

        // Card HTML (scoped styles/IDs within this section)
        card.innerHTML = `
            <img src="${plant.image}" alt="${plant.name}" class="post-image">
            <div class="post-content">
                <div class="post-title">${plant.name}</div>
                <div class="post-text">Category: ${plant.category || "Flower"}</div>
                <div style="display:flex; align-items:center;">
                    <a class="btn-read-more" style="margin-right:120px;">View More</a>
                    <a href="#"
                       class="btn-favourite"
                       data-id="${plantId}"
                       style="color: ${isFavourite ? "#e74c3c" : "#ccc"};">
                       <i class="fas fa-heart"></i>
                       <span class="fav-count" style="font-size:14px;">${favCount}</span>
                    </a>
                </div>
            </div>
        `;

        // View More (scoped to this section)
        const readMoreBtn = card.querySelector(".btn-read-more");
        if (readMoreBtn) {
            readMoreBtn.addEventListener("click", () => {
                if (!postsGrid || !detailView || !detailedPostContent) return;
                postsGrid.classList.add("hidden");
                
                detailView.classList.remove("hidden-plant"); // show detail view
                detailedPostContent.innerHTML = `
                    <img src="${plant.image}" class="card-img-top" alt="${plant.name}">
                    <h1>${plant.name}</h1>
                    <p>${plant.description || ""}</p>
                `;
            });
        }

        // Favourite toggle (per user, per plant)
        const favBtn = card.querySelector(".btn-favourite");
        const favCountSpan = card.querySelector(".fav-count");

        if (favBtn) {
            favBtn.addEventListener("click", (e) => {
                e.preventDefault();

                if (!loggedInUser || !userEmail) {
                    alert("Please login to add favourites.");
                    return;
                }

                // Re-read freshest data in case other scripts updated it
                let freshFavouritesData = JSON.parse(localStorage.getItem("favourites-plants") || "{}");
                if (!freshFavouritesData || typeof freshFavouritesData !== "object") freshFavouritesData = {};
                let freshUserFavourites = Array.isArray(freshFavouritesData[userEmail]) ? freshFavouritesData[userEmail] : [];

                const idx = freshUserFavourites.findIndex(f => String(f.id) === plantId);

                if (idx !== -1) {
                    // Remove
                    freshUserFavourites.splice(idx, 1);
                    favBtn.style.color = "#ccc";
                } else {
                    // Add full object for later display
                    freshUserFavourites.push({
                        id: plantId,
                        name: plant.name,
                        image: plant.image,
                        category: plant.category || "Flower",
                        description: plant.description || ""
                    });
                    favBtn.style.color = "#e74c3c";
                }

                // Persist per-user favourites
                freshFavouritesData[userEmail] = freshUserFavourites;
                localStorage.setItem("favourites-plants", JSON.stringify(freshFavouritesData));

                // Update local vars so subsequent clicks are in sync
                favouritesData = freshFavouritesData;
                userFavourites = freshUserFavourites;

                // Recalculate count across all users
                let newCount = 0;
                Object.values(favouritesData).forEach(userFavs => {
                    if (Array.isArray(userFavs) && userFavs.some(f => String(f.id) === plantId)) {
                        newCount++;
                    }
                });
                if (favCountSpan) favCountSpan.textContent = newCount;
            });
        }

        if (postsGrid) postsGrid.appendChild(card);
    });

    // Back button (scoped)
    if (backButton) {
        backButton.addEventListener("click", () => {
            if (!postsGrid || !detailView) return;
            detailView.classList.add("hidden-plant"); // hide detail again
            postsGrid.classList.remove("hidden");
        });
    }
}

// Run only for this section; does not affect book.js
document.addEventListener("DOMContentLoaded", loadPlanting);
