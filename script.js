document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector("#main-header");
    const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
    const navLinks = document.querySelector(".nav-links");
    const navAnchors = document.querySelectorAll(".nav-links a");
    const installButtons = document.querySelectorAll(".install-button");
    let deferredInstallPrompt = null;

    const setMenuState = (isOpen) => {
        if (!mobileMenuToggle || !navLinks) {
            return;
        }

        document.body.classList.toggle("menu-open", isOpen);
        navLinks.classList.toggle("active", isOpen);
        mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    };

    if (header) {
        window.addEventListener("scroll", () => {
            header.classList.toggle("scrolled", window.scrollY > 24);
        });
    }

    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener("click", () => {
            const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
            setMenuState(!isOpen);
        });

        navAnchors.forEach((link) => {
            link.addEventListener("click", () => setMenuState(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenuState(false);
            }
        });

        document.addEventListener("click", (event) => {
            const clickedInsideNav = navLinks.contains(event.target);
            const clickedToggle = mobileMenuToggle.contains(event.target);

            if (!clickedInsideNav && !clickedToggle) {
                setMenuState(false);
            }
        });
    }

    const revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14 }
        );

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add("visible"));
    }

    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        deferredInstallPrompt = event;
        installButtons.forEach((button) => {
            button.hidden = false;
        });
    });

    installButtons.forEach((button) => {
        button.addEventListener("click", async () => {
            if (!deferredInstallPrompt) {
                return;
            }

            deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            installButtons.forEach((installButton) => {
                installButton.hidden = true;
            });
        });
    });

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js").catch((error) => {
                console.error("Service Worker registration failed:", error);
            });
        });
    }
});
