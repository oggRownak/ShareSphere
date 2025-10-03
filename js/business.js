function loadBusiness() {
  const businessIdeas = JSON.parse(localStorage.getItem("businessIdeas")) || [];
  const businessGrid = document.getElementById("businessGrid");
  const detailView = document.getElementById("businessDetailView");
  const detailedContent = document.getElementById("businessDetailContent");
  const backButton = document.getElementById("businessBackButton");

  businessGrid.innerHTML = businessIdeas.length === 0 ? "<p>No business ideas available.</p>" : "";

  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
  const userEmail = loggedInUser ? loggedInUser.email : null;

  let favouritesData = JSON.parse(localStorage.getItem("favourites-business")) || {};
  let userFavourites = userEmail ? favouritesData[userEmail] || [] : [];

  businessIdeas.forEach((idea) => {
    if (!idea.id) return;

    const card = document.createElement("div");
    card.className = "post-card";

    const isFavourite = userFavourites.some(f => f.id === idea.id);

    let favCount = 0;
    Object.values(favouritesData).forEach(userFavs => {
      if (userFavs.some(f => f.id === idea.id)) {
        favCount++;
      }
    });

    card.innerHTML = `
      <img src="${idea.image}" alt="${idea.name}" class="post-image">
      <div class="post-content">
        <div class="post-title">${idea.name}</div>
        <div class="post-text">Cost: ${idea.cost} ks</div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <a class="btn-read-more">View More</a>
          <a href="#" class="btn-favourite" data-id="${idea.id}" style="color: ${isFavourite ? "#e74c3c" : "#ccc"};">
            <i class="fas fa-heart"></i>
            <span class="fav-count" style="font-size:14px;">${favCount}</span>
          </a>
        </div>
      </div>
    `;

    card.querySelector(".btn-read-more").addEventListener("click", () => {
      businessGrid.classList.add("hidden");
      detailView.classList.remove("hidden");
      detailedContent.innerHTML = `
        <div class="detail-image">
          <img src="${idea.image}" alt="${idea.name}">
        </div>
        <div class="detail-info">
          <h1>${idea.name}</h1><hr>
          <p><strong>Cost:</strong> ${idea.cost} ks</p>
          <p>${idea.description || ""}</p>
        </div>
      `;
    });

    const favBtn = card.querySelector(".btn-favourite");
    const favCountSpan = card.querySelector(".fav-count");

    favBtn.addEventListener("click", (e) => {
      e.preventDefault();

      if (!loggedInUser) {
        alert("Please login to add favourites.");
        return;
      }

      const existingIndex = userFavourites.findIndex(f => f.id === idea.id);

      if (existingIndex !== -1) {
        userFavourites.splice(existingIndex, 1);
        favBtn.style.color = "#ccc";
      } else {
        userFavourites.push({
          id: idea.id,
          name: idea.name,
          image: idea.image,
          cost: idea.cost,
          description: idea.description || ""
        });
        favBtn.style.color = "#e74c3c";
      }

      favouritesData[userEmail] = userFavourites;
      localStorage.setItem("favourites-business", JSON.stringify(favouritesData));

      let newCount = 0;
      Object.values(favouritesData).forEach(userFavs => {
        if (userFavs.some(f => f.id === idea.id)) {
          newCount++;
        }
      });
      favCountSpan.textContent = newCount;
    });

    businessGrid.appendChild(card);
  });

  backButton.addEventListener("click", () => {
    detailView.classList.add("hidden");
    businessGrid.classList.remove("hidden");
  });
}

document.addEventListener("DOMContentLoaded", loadBusiness);
