const registerForm = document.getElementById('register-form');

if (registerForm) {
    const registermessage = document.getElementById('register-message')

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const first_name = document.getElementById('first_name').value.trim();
        const last_name = document.getElementById('last_name').value.trim();
        const password = document.getElementById('password').value;
        const password2 = document.getElementById('confirm-password').value;
        
        if (password !== password2) {
            registermessage.textContent = 'Passwords do not match.';
            registermessage.style.color = 'red';
            return;
        }

        registermessage.textContent = 'Registering...';
        registermessage.style.color = 'black';

        try {
            const response = await fetch(`${BASE_URL}api/register/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username,
                    email,
                    first_name,
                    last_name,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                registermessage.textContent =
                    data.username?.[0] ||
                    data.email?.[0] ||
                    data.password?.[0] ||
                    data.message ||
                    'Registration failed. Please check your information.';

                registermessage.style.color = 'red';
                return;
            }

            registerForm.reset();

            registermessage.textContent = data.message;
            registermessage.style.color = 'green';
        } catch (error) {
            registermessage.textContent = 'An error occurred while registering.';
            registermessage.style.color = 'red';
        }
    });
}


// Login form submission
const LoginForm = document.getElementById('login-form');

if (LoginForm) {

    const loginmessage = document.getElementById('login-message');

    LoginForm.addEventListener('submit', async (e) => {

        e.preventDefault();

        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        loginmessage.textContent = 'Logging in...';
        loginmessage.style.color = 'green';

        try {

            const response = await fetch(`${BASE_URL}api/auth/login/`, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    username,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {

                loginmessage.textContent =
                    data.error || data.detail || 'Login failed. Please check your credentials.';

                loginmessage.style.color = 'red';

                return;
            }

            // Store tokens
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);

            // Store user information
            localStorage.setItem('user', JSON.stringify({

                username: data.username,
                email: data.email,
                first_name: data.first_name,
                last_name: data.last_name

            }));
            loginmessage.textContent = 'Login successful!';
            loginmessage.style.color = 'green';

            // Show the dashboard link and hide the login link
            document.getElementById('login-link').style.display = 'none';
            document.getElementById('dashboard-link').style.display = 'inline';

            window.location.href = '/dashboard/';

        } catch (error) {
            loginmessage.textContent = 'An error occurred while logging in.';
            loginmessage.style.color = 'red';

        }

    });
}


// Logout functionality

const logoutBtn = document.getElementById('logoutBton');

if (logoutBtn) {
    logoutBtn.addEventListener('click', Logout);
}

function Logout() {

    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');

    window.location.href = '/f/login/';
}






// JWT Authentication Handler

const REFRESH_URL = `${BASE_URL}api/auth/refresh/`;

async function authFetch(url, options = {}) {

    let accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');

    // No tokens available
    if (!accessToken || !refreshToken) {
        Logout();
        return null;
    }

    const sendRequest = (token) => fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`
        }
    });

    try {

        let response = await sendRequest(accessToken);

        // Access token still valid
        if (response.status !== 401) {
            return response;
        }

        // Refresh access token
        const refreshResponse = await fetch(REFRESH_URL, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                refresh: refreshToken
            })

        });

        if (!refreshResponse.ok) {
            Logout();
            return null;
        }

        const data = await refreshResponse.json();

        if (!data.access) {
            Logout();
            return null;
        }

        localStorage.setItem('access_token', data.access);

        // Retry original request
        response = await sendRequest(data.access);

        if (response.status === 401) {
            Logout();
            return null;
        }

        return response;

    } catch (error) {

        console.error('Authentication error:', error);
        throw error;

    }
}
