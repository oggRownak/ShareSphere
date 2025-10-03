// DOM elements
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const headerToggle = document.getElementById('headerToggle');
        const mainContent = document.getElementById('mainContent');
        const navLinks = document.querySelectorAll('.nav-link');
        const loginBtn = document.getElementById('loginBtn');
        const profileImg = document.getElementById('profileImg');

        // Simulate login check
        const isLoggedIn = false;
        if (isLoggedIn) {
            loginBtn.style.display = 'none';
            profileImg.style.display = 'block';
        }

        // Toggle sidebar
        headerToggle.addEventListener('click', function() {
            const isActive = sidebar.classList.toggle('active');
            overlay.style.display = isActive && window.innerWidth < 768 ? 'block' : 'none';
            
            // On large screens, keep main usable and only shift slightly if desired
            if (window.innerWidth >= 768) {
                mainContent.classList.toggle('shifted', isActive);
            }
        });

        // Close sidebar when clicking overlay
        overlay.addEventListener('click', function() {
            sidebar.classList.remove('active');
            overlay.style.display = 'none';
            if (window.innerWidth >= 768) {
                mainContent.classList.remove('shifted');
            }
        });

        // Show section
        function showSection(sectionId) {
            document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.dataset.section === sectionId) {
                    link.classList.add('active');
                }
            });

            if (window.innerWidth < 768) {
                sidebar.classList.remove('active');
                overlay.style.display = 'none';
            }
        }

        // Sidebar nav click
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                showSection(this.dataset.section);
            });
        });

        // Handle resize
        window.addEventListener('resize', function() {
            if (window.innerWidth >= 768) {
                overlay.style.display = 'none';
                // Keep main content accessible and shifted only if sidebar active
                mainContent.classList.toggle('shifted', sidebar.classList.contains('active'));
            } else {
                mainContent.classList.remove('shifted');
            }
        });

        // Initial load
        if (window.innerWidth >= 992) {
            sidebar.classList.add('active');
            mainContent.classList.add('shifted');
        }

        // auth.js
        document.addEventListener("DOMContentLoaded", updateAuthAndSettingsButtons);

        function updateAuthAndSettingsButtons() {
            const loginButton = document.querySelector(".login-btn");
            const profileImg = document.getElementById("profileImg");

            if (!loginButton || !profileImg) return;

            // Check login status
            const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
            const loggedInAdmin = JSON.parse(localStorage.getItem("loggedInAdmin") || "null");
            const isLoggedIn = loggedInUser || loggedInAdmin;

            // Set user name in header
                document.getElementById("username").textContent = loggedInUser.username;

            if (isLoggedIn) {
                // Hide login button, show profile image
                loginButton.style.display = "none";
                profileImg.style.display = "inline-block";

                const currentUser = loggedInUser || loggedInAdmin;

                // Use user's profile image or default
                const profileImage = currentUser.profileImage || "../images/profile.webp";
                profileImg.src = profileImage;
                profileImg.alt = "Profile Image";
                profileImg.style.width = "40px";
                profileImg.style.height = "40px";
                profileImg.style.borderRadius = "50%";
                profileImg.style.objectFit = "cover";
            } else {
                // Show login button, hide profile image
                loginButton.style.display = "inline-block";
                profileImg.style.display = "none";
            }
        }

