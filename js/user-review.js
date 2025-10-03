const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
const feedbackContainer = document.getElementById("feedbackContainer");

if (loggedInUser) {
    document.getElementById("writeReviewBox").style.display = "block";
}

function loadFeedbacks() {
    const feedbacks = JSON.parse(localStorage.getItem("feedbacks") || "[]");
    feedbackContainer.innerHTML = "";

    feedbacks.forEach((fb, index) => {
        const card = document.createElement("div");
        card.className = `review-card zoom-in delay-${index}`;

        // Get the most current user data from localStorage
        const allUsers = JSON.parse(localStorage.getItem('users') || "[]");
        const reviewUser = allUsers.find(user => 
            user.username === fb.username || user.email === fb.username
        ) || fb;

        card.innerHTML = `
            <img src="${reviewUser.profileImage || '../images/profile.jpg'}" alt="User Profile image">
            <h4>${reviewUser.fullName || reviewUser.username}</h4>
            <p>${fb.text}</p>
        `;

        feedbackContainer.appendChild(card);
    });
}

function submitReview() {
    if (!loggedInUser) {
        alert("Please log in to submit a review.");
        return;
    }

    const text = document.getElementById("reviewText").value.trim();
    if (!text) {
        alert("Please write something.");
        return;
    }

    const feedbacks = JSON.parse(localStorage.getItem("feedbacks") || "[]");

    const newFeedback = {
        username: loggedInUser.username || loggedInUser.email,
        text: text
        // No need to store image separately as we'll pull from user data
    };

    feedbacks.unshift(newFeedback);
    localStorage.setItem("feedbacks", JSON.stringify(feedbacks));

    document.getElementById("reviewText").value = "";
    loadFeedbacks();
}

loadFeedbacks();