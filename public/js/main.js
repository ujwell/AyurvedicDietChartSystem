document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.querySelector(
        ".sidebar, .profile-sidebar"
    );

    const header = document.querySelector(
        ".dashboard-header, .profile-header"
    );

    if (!sidebar || !header) return;

    // Create mobile menu button
    const menuButton = document.createElement("button");

    menuButton.type = "button";
    menuButton.className = "mobile-menu-toggle";
    menuButton.innerHTML = "☰";

    sidebar.id = sidebar.id || "mobile-sidebar";

    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", sidebar.id);

    header.prepend(menuButton);

    // Create sidebar overlay
    const overlay = document.createElement("div");

    overlay.className = "sidebar-overlay";

    document.body.appendChild(overlay);

    document.documentElement.classList.add("js-enabled");

    // Open sidebar
    function openSidebar() {

        sidebar.classList.add("open");
        overlay.classList.add("active");

        document.body.classList.add("sidebar-open");

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");

        const firstLink = sidebar.querySelector("a");

        if (firstLink) firstLink.focus();

    }

    // Close sidebar
    function closeSidebar(restoreFocus = false) {

        sidebar.classList.remove("open");
        overlay.classList.remove("active");

        document.body.classList.remove("sidebar-open");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");

        if (restoreFocus) menuButton.focus();

    }

    // Toggle sidebar
    menuButton.addEventListener("click", function () {

        if (sidebar.classList.contains("open")) {

            closeSidebar(true);

        } else {

            openSidebar();

        }

    });

    // Close when clicking outside
    overlay.addEventListener("click", function () {

        closeSidebar(true);

    });

    // Close using Escape key
    document.addEventListener("keydown", function (event) {

        if (
            event.key === "Escape" &&
            sidebar.classList.contains("open")
        ) {

            closeSidebar(true);

        }

    });

    // Close when selecting a navigation link
    sidebar.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            closeSidebar();

        });

    });

    // Reset sidebar on desktop
    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {

            closeSidebar();

        }

    });

});