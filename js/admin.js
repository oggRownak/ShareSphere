// ====== SHARED HELPERS ======
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}
function readFile(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.readAsDataURL(file);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadDashboard();
    setupNavigation();
    setupMobileMenu();
    updateAdminHeader();

    // Initialize modules
    BooksModule.init();
    PlantsModule.init();
});

// ====== NAV / HEADER ======
function setupNavigation() {
    const navLinks = document.querySelectorAll('aside a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.dataset.section;
            showSection(sectionId);
        });
    });
}
function setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('aside');
    if(menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
}
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    const navLinks = document.querySelectorAll('aside a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if(link.dataset.section === sectionId) link.classList.add('active');
    });
    if(window.innerWidth < 768) document.querySelector('aside').classList.remove('active');
}
function loadDashboard() {
    const books = JSON.parse(localStorage.getItem("books")) || [];
    document.getElementById("count-books").textContent = books.length;

    const businessPosts = JSON.parse(localStorage.getItem("business")) || [];
    document.getElementById("count-posts").textContent = businessPosts.length;

    const plantingPosts = JSON.parse(localStorage.getItem("plants")) || [];
    document.getElementById("count-planting").textContent = plantingPosts.length;

    const ideas = JSON.parse(localStorage.getItem("ideas")) || [];
    document.getElementById("count-ideas").textContent = ideas.length;

    const users = JSON.parse(localStorage.getItem("users")) || [];
    document.getElementById("count-users").textContent = users.length;

    const admins = JSON.parse(localStorage.getItem("admins")) || [];
    document.getElementById("count-admins").textContent = admins.length;
}
function updateAdminHeader() {
    const admin = JSON.parse(localStorage.getItem("loggedInAdmin") || "null");
    if (!admin || !admin.adminUsername) {
        alert("Unauthorized access. Redirecting to login...");
        window.location.href = "../login.html";
        return;
    }
    document.getElementById("adminName").textContent = admin.adminUsername;
    const img = document.getElementById("adminProfileImg");
    const storedImg = localStorage.getItem("adminProfileImg");
    if (storedImg) img.src = storedImg;
    img.onerror = function() {
        this.onerror = null;
        this.src = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    };
}

// ====== BOOKS MODULE ======
const BooksModule = (() => {
    let books = JSON.parse(localStorage.getItem("books")) || [];
    let bookEditIndex = null;

    // ensure IDs
    books = books.map(b => b.id ? b : { ...b, id: generateId() });
    localStorage.setItem("books", JSON.stringify(books));

    // scoped elements
    const bookFormContainer = document.getElementById("bookFormContainer");
    const bookFormTitle = document.getElementById("bookFormTitle");
    const bookForm = document.getElementById("bookForm");
    const bookTableBody = document.getElementById("bookTableBody");
    const totalBooksCount = document.getElementById("totalBooksCount");

    function render() {
        totalBooksCount.textContent = books.length;
        bookTableBody.innerHTML = "";
        books.forEach((book, index) => {
            const row = `
                <tr>
                    <td>${index + 1}</td>
                    <td><img src="${book.image || ''}" alt="Book" style="width:50px;height:auto;"></td>
                    <td>${book.name || ''}</td>
                    <td>${book.author || ''}</td>
                    <td>${book.description ? book.description.substring(0, 50) + '...' : ''}</td>
                    <td>${book.pdf ? `<a href="${book.pdf}" target="_blank">View File</a>` : ''}</td>
                    <td>
                        <button class="edit" onclick="editBook(${index})"><i class="fas fa-edit"></i></button>
                        <button class="delete" onclick="deleteBook(${index})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>`;
            bookTableBody.insertAdjacentHTML('beforeend', row);
        });
    }
    function save() {
        localStorage.setItem("books", JSON.stringify(books));
        render();
        loadDashboard();
    }

    // expose handlers globally for inline onclick
    window.showBookForm = function(edit = false) {
        bookFormContainer.classList.remove("hidden");
        if (!edit) {
            bookForm.reset();
            bookEditIndex = null;
            bookFormTitle.textContent = "Add New Book";
        }
    }
    window.hideBookForm = function() {
        bookFormContainer.classList.add("hidden");
    }
    window.editBook = function(index) {
        const book = books[index];
        document.getElementById("bookName").value = book.name || "";
        document.getElementById("bookAuthor").value = book.author || "";
        document.getElementById("bookDescription").value = book.description || "";
        bookEditIndex = index;
        bookFormTitle.textContent = "Edit Book";
        showBookForm(true);
    }
    window.deleteBook = function(index) {
        if (confirm("Are you sure you want to delete this book?")) {
            books.splice(index, 1);
            save();
        }
    }

    bookForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("bookName").value;
        const author = document.getElementById("bookAuthor").value;
        const description = document.getElementById("bookDescription").value;
        const imageFile = document.getElementById("bookImage").files[0];
        const pdfFile = document.getElementById("bookPDF").files[0];

        let imageData = (bookEditIndex !== null && books[bookEditIndex].image) ? books[bookEditIndex].image : "";
        let pdfData = (bookEditIndex !== null && books[bookEditIndex].pdf) ? books[bookEditIndex].pdf : "";

        if (imageFile) imageData = await readFile(imageFile);
        if (pdfFile) pdfData = await readFile(pdfFile);

        if (bookEditIndex === null) {
            books.push({ id: generateId(), name, author, description, image: imageData, pdf: pdfData });
        } else {
            books[bookEditIndex] = { ...books[bookEditIndex], name, author, description, image: imageData, pdf: pdfData };
        }
        save();
        hideBookForm();
    });

    function init() { render(); }
    return { init };
})();

// ====== PLANTS MODULE ======
const PlantsModule = (() => {
    let plants = JSON.parse(localStorage.getItem("plants")) || [];
    let plantEditIndex = null;

    plants = plants.map(p => p.id ? p : { ...p, id: generateId() });
    localStorage.setItem("plants", JSON.stringify(plants));

    const plantFormContainer = document.getElementById("plantFormContainer");
    const plantFormTitle = document.getElementById("plantFormTitle");
    const plantForm = document.getElementById("plantForm");
    const plantTableBody = document.getElementById("plantTableBody");
    const totalPlantsCount = document.getElementById("totalPlantsCount");

    function render() {
        totalPlantsCount.textContent = plants.length;
        plantTableBody.innerHTML = "";
        plants.forEach((plant, index) => {
            const row = `
                <tr>
                    <td>${index + 1}</td>
                    <td><img src="${plant.image || ''}" alt="Plant" style="width:50px;height:auto;"></td>
                    <td>${plant.name || ''}</td>
                    <td>${plant.description ? plant.description.substring(0, 50) + '...' : ''}</td>
                    <td>
                        <button class="edit" onclick="editPlant(${index})"><i class="fas fa-edit"></i></button>
                        <button class="delete" onclick="deletePlant(${index})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>`;
            plantTableBody.insertAdjacentHTML('beforeend', row);
        });
    }
    function save() {
        localStorage.setItem("plants", JSON.stringify(plants));
        render();
        loadDashboard();
    }

    // expose handlers globally for inline onclick
    window.showPlantForm = function(edit = false) {
        plantFormContainer.classList.remove("hidden");
        if (!edit) {
            plantForm.reset();
            plantEditIndex = null;
            plantFormTitle.textContent = "Add New Planting Post";
        }
    }
    window.hidePlantForm = function() {
        plantFormContainer.classList.add("hidden");
    }
    window.editPlant = function(index) {
        const plant = plants[index];
        document.getElementById("plantName").value = plant.name || "";
        document.getElementById("plantDescription").value = plant.description || "";
        plantEditIndex = index;
        plantFormTitle.textContent = "Edit Planting Post";
        showPlantForm(true);
    }
    window.deletePlant = function(index) {
        if (confirm("Are you sure you want to delete this plant post?")) {
            plants.splice(index, 1);
            save();
        }
    }

    plantForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("plantName").value;
        const description = document.getElementById("plantDescription").value;
        const imageFile = document.getElementById("plantImage").files[0];

        let imageData = (plantEditIndex !== null && plants[plantEditIndex].image) ? plants[plantEditIndex].image : "";
        if (imageFile) imageData = await readFile(imageFile);

        if (plantEditIndex === null) {
            plants.push({ id: generateId(), name, description, image: imageData });
        } else {
            plants[plantEditIndex] = { ...plants[plantEditIndex], name, description, image: imageData };
        }
        save();
        hidePlantForm();
    });

    function init() { render(); }
    return { init };
})();

// setting js
const admin = JSON.parse(localStorage.getItem("loggedInAdmin"));
const avatarImg = document.getElementById("adminAvatarImg");
const initialText = document.getElementById("adminInitialText");
const nameEl = document.getElementById("adminName");

function renderAdmin() {
    if (admin) {
        document.getElementById("adminUsername").textContent = admin.adminUsername || "";
        document.getElementById("adminEmail").textContent = admin.email || "admin@gmail.com";
        nameEl.textContent = admin.adminUsername || "Admin";

        const adminImage = localStorage.getItem("adminProfileImg");
        if (adminImage) {
            avatarImg.src = adminImage;
            avatarImg.style.display = "block";
            initialText.style.display = "none";
        } else {
            initialText.textContent = (admin.adminUsername?.substring(0, 2) || "AD").toUpperCase();
            avatarImg.style.display = "none";
            initialText.style.display = "block";
        }
    }
}

function updateAdminProfile() {
    const name = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value.trim();
    const file = document.getElementById("adminImage").files[0];

    if (!name || !password) {
        alert("Please enter both name and password.");
        return;
    }

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const image = e.target.result;
            saveAdmin(name, password, image);
        };
        reader.readAsDataURL(file);
    } else {
        const image = localStorage.getItem("adminProfileImg") || "";
        saveAdmin(name, password, image);
    }
}

function saveAdmin(name, password, image) {
    const updatedAdmin = {
        ...admin,
        adminUsername: name,
        adminPassword: password,
        email: admin.email
    };

    localStorage.setItem("loggedInAdmin", JSON.stringify(updatedAdmin));
    localStorage.setItem("adminProfileImg", image);

    // Update in "admins" list as well
    let admins = JSON.parse(localStorage.getItem("admins") || "[]");
    const index = admins.findIndex(a => a.email === admin.email);
    if (index !== -1) {
        admins[index] = updatedAdmin;
        localStorage.setItem("admins", JSON.stringify(admins));
    }

    renderAdmin();
    alert("Profile updated successfully.");
}

function toggleAddAdmin() {
    const profile = document.getElementById("profileSection");
    const addSection = document.getElementById("addAdminSection");
    const isAddShown = addSection.style.display === "block";

    addSection.style.display = isAddShown ? "none" : "block";
    profile.style.display = isAddShown ? "block" : "none";
}

function addNewAdmin() {
    const username = document.getElementById("newAdminUsername").value.trim();
    const email = document.getElementById("newAdminEmail").value.trim();
    const password = document.getElementById("newAdminPassword").value.trim();

    if (!username || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    let admins = JSON.parse(localStorage.getItem("admins") || "[]");

    if (admins.some(a => a.adminUsername === username || a.email === email)) {
        alert("Admin with this username or email already exists.");
        return;
    }

    const newAdmin = {
        adminUsername: username,
        email: email,
        adminPassword: password
    };

    admins.push(newAdmin);
    localStorage.setItem("admins", JSON.stringify(admins));

    alert("New admin added successfully!");

    // Clear input fields
    document.getElementById("newAdminUsername").value = "";
    document.getElementById("newAdminEmail").value = "";
    document.getElementById("newAdminPassword").value = "";
}

renderAdmin();

// admin list js
const admins = JSON.parse(localStorage.getItem("admins")) || [];
document.getElementById("total-admins").textContent = admins.length;


document.addEventListener("DOMContentLoaded", () => {
renderAdmins();
});
function renderAdmins() {
const admins = JSON.parse(localStorage.getItem("admins")) || [];

const tbody = document.getElementById("adminTableBody");
tbody.innerHTML = "";

if (admins.length === 0) {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "No admin data found.";
    td.style.textAlign = "center";
    row.appendChild(td);
    tbody.appendChild(row);
    return;
}

admins.forEach((admin, index) => {
    const row = document.createElement("tr");

    // Initialize status if it doesn't exist
    if (!admin.status) {
    admin.status = "Active";
    localStorage.setItem("admins", JSON.stringify(admins));
    }

    row.innerHTML = `
    <td data-label="No">${index + 1}</td>
    <td data-label="Username">${admin.adminUsername || 'N/A'}</td>
    <td data-label="Email">${admin.email || 'N/A'}</td>
    <td data-label="Status" class="${admin.status === 'Suspended' ? 'suspended-status' : 'active-status'}">
        ${admin.status}
    </td>
    <td data-label="Action" class="action-cell">
        <button class="suspend-btn" onclick="toggleStatus(${index})">
        ${admin.status === 'Suspended' ? 'Activate' : 'Suspend'}
        </button>
        <button class="delete" onclick="deleteAdmin(${index})"><i class="fas fa-trash"></i></button>
    </td>
    `;

    tbody.appendChild(row);
});
}

function toggleStatus(index) {
const admins = JSON.parse(localStorage.getItem("admins")) || [];
admins[index].status = admins[index].status === "Active" ? "Suspended" : "Active";
localStorage.setItem("admins", JSON.stringify(admins));
renderAdmins();
}

function deleteAdmin(index) {
if (confirm("Are you sure you want to delete this admin?")) {
    const admins = JSON.parse(localStorage.getItem("admins")) || [];
    // Prevent deleting the last admin
    if (admins.length <= 1) {
    alert("You cannot delete the last admin account.");
    return;
    }
    admins.splice(index, 1);
    localStorage.setItem("admins", JSON.stringify(admins));
    renderAdmins();
}
}

// admin-usermanagement js
let users = JSON.parse(localStorage.getItem("users") || "[]");
document.getElementById("totalusers").textContent = users.length;

const tbody = document.getElementById("userTableBody");
renderUsers();

function renderUsers() {
    tbody.innerHTML = "";
    users.forEach((user, index) => {
    if (!user.status) user.status = "Active";

    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${index + 1}</td>
        <td>${user.profileImage 
            ? `<img src="${user.profileImage}" alt="User Image" class="profile-img" />`
            : `<div class="avatar-initials">${getInitials(user.fullName || user.username)}</div>`
        }</td>
        <td>${user.username}</td>
        <td>${user.email}</td>
        
        <td class="${user.status === 'Suspended' ? 'suspended-status' : 'active-status'}">${user.status}</td>
        <td>
        <button class="suspend-btn" onclick="toggleStatus(${index})">
            ${user.status === 'Suspended' ? 'Activate' : 'Suspend'}
        </button>
        <button class="delete" onclick="deleteUser(${index})"><i class="fas fa-trash"></i></button>
        </td>
    `;
    tbody.appendChild(row);
    });

    localStorage.setItem("users", JSON.stringify(users));
    document.getElementById("count-users").textContent = users.length;
}

function toggleStatus(index) {
    users[index].status = users[index].status === "Active" ? "Suspended" : "Active";
    renderUsers();
}

function deleteUser(index) {
    if (confirm("Are you sure you want to delete this user?")) {
    users.splice(index, 1);
    renderUsers();
    }
}

// feedback js
const container = document.getElementById("feedbackTableContainer");
let feedbacks = JSON.parse(localStorage.getItem("feedbacks") || "[]");

// Add timestamps to any existing feedbacks that don't have them
function migrateFeedbacks() {
    let needsUpdate = false;
    const updatedFeedbacks = feedbacks.map(fb => {
        if (!fb.timestamp) {
            needsUpdate = true;
            return {
                ...fb,
                timestamp: new Date().toISOString() // Add current timestamp to old feedbacks
            };
        }
        return fb;
    });
    
    if (needsUpdate) {
        localStorage.setItem("feedbacks", JSON.stringify(updatedFeedbacks));
        feedbacks = updatedFeedbacks;
    }
}

function loadFeedbacks() {
    container.innerHTML = "";

    if (feedbacks.length === 0) {
        container.innerHTML = `<div class="no-data">No feedbacks found.</div>`;
        return;
    }

    // Get all users data from localStorage
    const allUsers = JSON.parse(localStorage.getItem('users') || "[]");

    let table = `<table class="feedback-table">
        <thead>
            <tr>
                <th>No</th>
                <th>User</th>
                <th>Profile</th>
                <th>Feedback</th>
                <th>Date</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>`;

    feedbacks.forEach((fb, index) => {
        // Find the user who created this feedback
        const user = allUsers.find(u => u.username === fb.username || u.email === fb.username) || fb;
        
        // Format the date properly
        let dateDisplay = 'N/A';
        if (fb.timestamp) {
            try {
                dateDisplay = new Date(fb.timestamp).toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            } catch (e) {
                console.error("Error formatting date:", e);
                dateDisplay = 'Invalid Date';
            }
        }

        table += `
            <tr>
                <td>${index + 1}</td>
                <td>${user.fullName || user.username}</td>
                <td>
                    ${user.profileImage 
                        ? `<img src="${user.profileImage}" alt="User Image" class="profile-img" />`
                        : `<div class="avatar-initials">${getInitials(user.fullName || user.username)}</div>`
                    }
                </td>
                <td>${fb.text}</td>
                <td>${dateDisplay}</td>
                <td><button class="delete" onclick="deleteFeedback(${index})"><i class="fas fa-trash"></i></button></td>
            </tr>
        `;
    });

    table += `</tbody></table>`;
    container.innerHTML = table;
}

function deleteFeedback(index) {
    if (confirm("Are you sure you want to delete this feedback?")) {
        feedbacks.splice(index, 1);
        localStorage.setItem("feedbacks", JSON.stringify(feedbacks));
        loadFeedbacks();
    }
}

// Helper function to get initials (consistent with profile settings)
function getInitials(name) {
    return (name || "U")
        .split(" ")
        .map(word => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

// Run the migration when the page loads
migrateFeedbacks();
loadFeedbacks();


const messages = JSON.parse(localStorage.getItem("contactMessages")) || [];
const tableBody = document.querySelector("#messageTable tbody");

function renderMessages() {
    tableBody.innerHTML = ""; // clear old rows
    if (messages.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='7' style='text-align:center;'>No messages found.</td></tr>";
    } else {
        messages.forEach((msg, index) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${msg.name}</td>
                <td>${msg.email}</td>
                <td>${msg.subject}</td>
                <td>${msg.message}</td>
                <td>${msg.date}</td>
                <td><button class="delete" onclick="deleteMessages(${index})"><i class="fas fa-trash"></i></button></td>
            `;
            tableBody.appendChild(row);
        });
    }
}

function deleteMessages(index) {
    if (confirm("Are you sure you want to delete this message?")) {
        messages.splice(index, 1); // remove from array
        localStorage.setItem("contactMessages", JSON.stringify(messages)); // update localStorage
        renderMessages(); // re-render table
    }
}

// Initial render
renderMessages();


// business idea 
function showBusinessForm() {
    document.getElementById('Overlay').classList.remove('hidden');
    document.getElementById('businessFormContainer').classList.remove('hidden');

    // Reset form for new entry
    document.getElementById('businessForm').reset();
    document.getElementById('businessId').value = '';
    document.getElementById('businessFormTitle').innerText = 'Add New Business Idea';
}

function closeBusinessPopup() {
    document.getElementById('Overlay').classList.add('hidden');
    document.getElementById('businessFormContainer').classList.add('hidden');
}

// Handle form submit
document.getElementById('businessForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const id = document.getElementById('businessId').value;
    const name = document.getElementById('businessName').value.trim();
    const cost = document.getElementById('businessCost').value.trim();
    const description = document.getElementById('businessDescription').value.trim();
    const imageInput = document.getElementById('businessImage');

    let businessIdeas = JSON.parse(localStorage.getItem('businessIdeas')) || [];

    // Handle image upload
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (event) {
            const imageUrl = event.target.result;
            saveBusinessIdea(id, name, cost, description, imageUrl, businessIdeas);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        // If editing, keep the old image
        let imageUrl = '';
        if (id) {
            const existing = businessIdeas.find(b => b.id === id);
            imageUrl = existing ? existing.imageUrl : '';
        }
        saveBusinessIdea(id, name, cost, description, imageUrl, businessIdeas);
    }
});

// Save new or edited business idea
function saveBusinessIdea(id, name, cost, description, imageUrl, businessIdeas) {
    if (id) {
        // Update existing
        businessIdeas = businessIdeas.map(item =>
            item.id === id ? { ...item, name, cost, description, imageUrl } : item
        );
    } else {
        // Add new
        const newId = Date.now().toString();
        businessIdeas.push({ id: newId, name, cost, description, imageUrl });
    }

    localStorage.setItem('businessIdeas', JSON.stringify(businessIdeas));
    renderBusinessTable();
    closeBusinessPopup();
}

// Render table
function renderBusinessTable() {
    const businessIdeas = JSON.parse(localStorage.getItem('businessIdeas')) || [];
    const tbody = document.getElementById('businessTableBody');
    tbody.innerHTML = '';

    businessIdeas.forEach((idea, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${idea.imageUrl ? `<img src="${idea.imageUrl}" style="width:50px;height:50px;object-fit:cover;">` : 'No Image'}</td>
            <td>${idea.name}</td>
            <td>${idea.cost}</td>
            <td>${idea.description}</td>
            <td>
                <button onclick="editBusiness('${idea.id}')">✏️ Edit</button>
                <button onclick="deleteBusiness('${idea.id}')">🗑️ Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('totalBusinessCount').innerText = businessIdeas.length;
}

// Edit business
function editBusiness(id) {
    const businessIdeas = JSON.parse(localStorage.getItem('businessIdeas')) || [];
    const idea = businessIdeas.find(item => item.id === id);

    if (idea) {
        document.getElementById('businessId').value = idea.id;
        document.getElementById('businessName').value = idea.name;
        document.getElementById('businessCost').value = idea.cost;
        document.getElementById('businessDescription').value = idea.description;
        document.getElementById('businessFormTitle').innerText = 'Edit Business Idea';

        showBusinessForm();
    }
}

// Delete business
function deleteBusiness(id) {
    let businessIdeas = JSON.parse(localStorage.getItem('businessIdeas')) || [];
    businessIdeas = businessIdeas.filter(item => item.id !== id);

    localStorage.setItem('businessIdeas', JSON.stringify(businessIdeas));
    renderBusinessTable();
}

// Initialize on load
document.addEventListener('DOMContentLoaded', renderBusinessTable);
