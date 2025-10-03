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







