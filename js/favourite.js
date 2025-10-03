document.addEventListener("DOMContentLoaded", function () {
    // Load favourites from localStorage
    const favourites = JSON.parse(localStorage.getItem("favourites")) || {
        books: [],
        plants: [],
        business: []
    };

    function saveFavourites() {
        localStorage.setItem("favourites", JSON.stringify(favourites));
    }

    function renderFavourites() {
        const booksList = document.getElementById("favBooksList");
        const plantsList = document.getElementById("favPlantsList");
        const businessList = document.getElementById("favBusinessList");
        const noFavMsg = document.getElementById("noFavPosts");

        // Clear existing
        booksList.innerHTML = "";
        plantsList.innerHTML = "";
        businessList.innerHTML = "";

        let hasFavourites = false;

        function createCard(item) {
            const card = document.createElement("div");
            card.classList.add("fav-card");
            card.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <h4>${item.title}</h4>
                <p>${item.description || ""}</p>
            `;
            return card;
        }

        if (favourites.books.length > 0) {
            favourites.books.forEach(book => booksList.appendChild(createCard(book)));
            hasFavourites = true;
        }
        if (favourites.plants.length > 0) {
            favourites.plants.forEach(plant => plantsList.appendChild(createCard(plant)));
            hasFavourites = true;
        }
        if (favourites.business.length > 0) {
            favourites.business.forEach(biz => businessList.appendChild(createCard(biz)));
            hasFavourites = true;
        }

        noFavMsg.style.display = hasFavourites ? "none" : "block";
    }

    // Call render on page load
    renderFavourites();

    // Example: Adding favourites dynamically
    document.querySelectorAll(".btn-favourite").forEach(btn => {
        btn.addEventListener("click", function (e) {
            e.preventDefault();
            const postCard = e.target.closest(".post-card"); // adjust selector to your post card
            const category = postCard.getAttribute("data-category"); // "books", "plants", "business"
            const title = postCard.querySelector("h3").innerText;
            const image = postCard.querySelector("img").src;
            const description = postCard.querySelector("p")?.innerText || "";

            // Prevent duplicates
            if (!favourites[category].some(item => item.title === title)) {
                favourites[category].push({ title, image, description });
                saveFavourites();
                renderFavourites();
            }
        });
    });
});
