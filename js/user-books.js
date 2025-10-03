function loadBooks() {
    const books = JSON.parse(localStorage.getItem("books")) || [];
    const postsGrid = document.getElementById("postsGrid");
    const detailView = document.getElementById("postDetailView");
    const detailedPostContent = document.getElementById("detailedPostContent");
    const backButton = document.getElementById("backButton");

    // Clear previous content
    postsGrid.innerHTML = books.length === 0 ? "<p>No books available.</p>" : "";

    // Get logged-in user info
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
    const userEmail = loggedInUser ? loggedInUser.email : null;

    // Load favorites once at the start
    let favouritesData = JSON.parse(localStorage.getItem("favourites-books")) || {};
    let userFavourites = userEmail ? favouritesData[userEmail] || [] : [];

    books.forEach((book) => {
        // Skip books without ID
        if (!book.id) {
            console.warn("Book missing ID:", book.name);
            return;
        }

        const card = document.createElement("div");
        card.className = "post-card";

        // Check if this book is in favorites
        const isFavourite = userFavourites.some(f => f.id === book.id);

        // Get favorite count for this book across all users
        let favCount = 0;
        Object.values(favouritesData).forEach(userFavs => {
            if (userFavs.some(f => f.id === book.id)) {
                favCount++;
            }
        });

        // Create card HTML
        card.innerHTML = `
            <img src="${book.image}" alt="${book.name}" class="post-image">
            <div class="post-content">
                <div class="post-title">${book.name}</div>
                <div class="post-text">by ${book.author}</div>
                <div style="display:flex;">
                    <a class="btn-read-more" style="margin-right:120px;">View More</a>
                    <a href="#" 
                        class="btn-favourite" 
                        data-id="${book.id}" 
                        style="color: ${isFavourite ? "#e74c3c" : "#ccc"};">
                        <i class="fas fa-heart"></i>
                        <span class="fav-count" style="font-size:14px;">${favCount}</span>
                    </a>
                </div>
            </div>
        `;

        // Handle "View More" click
        card.querySelector(".btn-read-more").addEventListener("click", () => {
            postsGrid.classList.add("hidden");
            detailView.classList.remove("hidden");
            detailedPostContent.innerHTML = `
                <div class="detail-image">
                    <img src="${book.image}" alt="${book.name}">
                    <div class="detail-buttons">
                        <a href="${book.pdf}" target="_blank">📖 Read Book</a>
                        <a href="${book.pdf}" download="${book.name.replace(/\s+/g, '_')}.pdf">📥 Download Book</a>
                    </div>
                </div>
                <div style="width: 3px; background-color: var(--primary-color); height: 320px;"></div>
                <div class="detail-info">
                    <h1>${book.name}</h1><hr>
                    <p><strong>Author:</strong> ${book.author}</p>
                    <p>${book.description || ""}</p>
                </div>
            `;
        });

        // Handle "Favourite" click
        const favBtn = card.querySelector(".btn-favourite");
        const favCountSpan = card.querySelector(".fav-count");

        favBtn.addEventListener("click", (e) => {
            e.preventDefault();

            if (!loggedInUser) {
                alert("Please login to add favourites.");
                return;
            }

            // Find the book in favorites
            const existingIndex = userFavourites.findIndex(f => f.id === book.id);

            if (existingIndex !== -1) {
                // Remove from favourites
                userFavourites.splice(existingIndex, 1);
                favBtn.style.color = "#ccc";
            } else {
                // Add to favourites
                userFavourites.push({
                    id: book.id,
                    name: book.name,
                    image: book.image,
                    author: book.author,
                    pdf: book.pdf,
                    description: book.description || ""
                });
                favBtn.style.color = "#e74c3c";
            }

            // Update and save the data
            favouritesData[userEmail] = userFavourites;
            localStorage.setItem("favourites-books", JSON.stringify(favouritesData));

            // Update favourite count dynamically
            let newCount = 0;
            Object.values(favouritesData).forEach(userFavs => {
                if (userFavs.some(f => f.id === book.id)) {
                    newCount++;
                }
            });
            favCountSpan.textContent = newCount;

            // Debug log
            console.log("Favorites updated:", favouritesData);
        });

        postsGrid.appendChild(card);
    });

    // Back button
    backButton.addEventListener("click", () => {
        detailView.classList.add("hidden");
        postsGrid.classList.remove("hidden");
    });
}

document.addEventListener("DOMContentLoaded", loadBooks);
