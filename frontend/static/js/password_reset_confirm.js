
const resetForm = document.getElementById('password-reset-form');
const resetMessage = document.getElementById('reset-message');

if (resetForm) {

    resetForm.addEventListener('submit', async function (e) {

        e.preventDefault();

        const newPassword = document.getElementById('new_password1').value.trim();
        const confirmPassword = document.getElementById('new_password2').value.trim();

        if (!newPassword || !confirmPassword) {
            resetMessage.textContent = "Please enter both passwords.";
            resetMessage.style.color = "red";
            return;
        }

        if (newPassword !== confirmPassword) {
            resetMessage.textContent = "Passwords do not match.";
            resetMessage.style.color = "red";
            return;
        }

        // Get UID and Token
        const pathParts = window.location.pathname.split('/');

        const uid = pathParts[2];
        const token = pathParts[3];

        if (!uid || !token) {
            resetMessage.textContent = "Invalid password reset link.";
            resetMessage.style.color = "red";
            window.location.href = '/forgot-password/';
            return;
        }

        // Dynamic API URL
        const ResetPassword_URL =
            `${BASE_URL}api/auth/reset/password/${uid}/${token}/`;

        try {

            resetMessage.textContent = "Processing...";
            resetMessage.style.color = "black";

            const response = await fetch(ResetPassword_URL, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    new_password: newPassword
                })

            });

            const data = await response.json();

            if(!response.ok) {

                resetMessage.textContent = data.message;
                resetMessage.style.color = "red";
                setTimeout(() => {
                    window.location.href = '/forgot-password/';
                }, 5000);
                return;
            }
            resetMessage.textContent = data.message;
            resetMessage.style.color = "green";
            window.location.href = '/reset/password/done/';

        } catch (error) {

            resetMessage.textContent = data.message;
            resetMessage.style.color = "red";

        }

    });

}
