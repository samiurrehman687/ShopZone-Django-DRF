
document.addEventListener("DOMContentLoaded", () => {

    const PROFILE_API_URL = `${BASE_URL}api/auth/edit/profile/`;

    const modal = document.getElementById("editProfileModal");
    const form = document.getElementById("editProfileForm");
    const message = document.getElementById("editProfileMessage");
    const saveBtn = document.getElementById("saveProfileBtn");

    const openBtn = document.getElementById("editProfileBtn");
    const closeBtn = document.getElementById("closeProfileModal");
    const cancelBtn = document.getElementById("cancelProfileBtn");

    const view = {
        username: document.getElementById("username"),
        first_name: document.getElementById("first-name"),
        last_name: document.getElementById("last-name"),
    };

    const input = {
        username: document.getElementById("edit-username"),
        first_name: document.getElementById("edit-first-name"),
        last_name: document.getElementById("edit-last-name"),
    };

    function showMessage(text, type = "") {
        message.textContent = text;
        message.className = "form-message " + type;
    }

    function openModal() {

        Object.keys(input).forEach((key) => {
            input[key].value = view[key].textContent.trim();
            input[key].classList.remove("input-error");
        });

        showMessage("");

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        input.username.focus();
    }

    function closeModal() {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    }

    openBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        Object.values(input).forEach((el) => {
            el.classList.remove("input-error");
        });

        const username = input.username.value.trim();

        if (!username) {
            input.username.classList.add("input-error");
            showMessage("Username is required.", "error");
            return;
        }

        const token = localStorage.getItem("access_token");

        if (!token) {
            showMessage("Please login again.", "error");
            return;
        }

        const payload = {
            username: username,
            first_name: input.first_name.value.trim(),
            last_name: input.last_name.value.trim(),
        };

        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";

        showMessage("");

        try {

            const response = await fetch(PROFILE_API_URL, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {

                const firstError = Object.values(data)[0];

                const errorText = Array.isArray(firstError)
                    ? firstError[0]
                    : (typeof firstError === "string"
                        ? firstError
                        : data.detail || "Profile update failed.");

                showMessage(errorText, "error");
                return;
            }

            const user = data.user;

            view.username.textContent = user.username;
            view.first_name.textContent = user.first_name || "-";
            view.last_name.textContent = user.last_name || "-";

            showMessage(data.message || "Profile updated successfully.", "success");

            setTimeout(closeModal, 900);

        } catch (error) {

            showMessage("Network error. Please try again.", "error");

        } finally {

            saveBtn.disabled = false;
            saveBtn.textContent = "Save Changes";

        }

    });

});
