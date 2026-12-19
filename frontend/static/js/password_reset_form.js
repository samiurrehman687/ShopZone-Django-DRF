const PasswordRest_URL = `${BASE_URL}api/auth/forgot/password/`;


const passwordResetForm = document.getElementById('password-reset-form');
const passwordResetMessage = document.getElementById('password-reset-message');

passwordResetForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const emailInput = document.getElementById('email').value;

    try {
        const response = await fetch(PasswordRest_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: emailInput })
        })
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        passwordResetForm.reset();
        passwordResetMessage.textContent = data.message;
        passwordResetMessage.style.color = 'green';

        setTimeout(() => {
            passwordResetMessage.textContent = '';
        }, 10000);
    } catch (error) {
        passwordResetMessage.textContent = data.message;
        passwordResetMessage.style.color = 'red';
    }
        
});