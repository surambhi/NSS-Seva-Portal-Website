document.addEventListener("DOMContentLoaded", () => {
    const contactForm = document.getElementById("contactForm");

    // Popup Elements
    const popupOverlay = document.getElementById("popupOverlay");
    const popupText = document.getElementById("popupText");
    const popupBtn = document.getElementById("popupBtn");

    // Function to show popup
    function showPopup(message, redirect = false) {
        popupText.textContent = message;
        popupOverlay.style.display = "flex";

        popupBtn.onclick = () => {
            popupOverlay.style.display = "none";
            if (redirect) {
                window.location.href = "/login";
            }
        };
    }

    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // 🔐 Login Check
        if (!currentUser || currentUser.trim() === "") {
            showPopup("Please login first!", true);
            return;
        }

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        try {
            const res = await fetch("/submit-contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message })
            });

            const data = await res.json();

            if (data.success) {
                showPopup("Message submitted successfully!");
                contactForm.reset();
            } else {
                showPopup(data.error || "Failed to submit. Try again later.");
            }

        } catch (err) {
            console.error("Error:", err);
            showPopup("Error submitting form. Please try again.");
        }
    });
});