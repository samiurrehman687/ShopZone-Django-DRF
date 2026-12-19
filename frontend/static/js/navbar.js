// Check JWT token
const navbarToken = localStorage.getItem('access_token');

const loginLink = document.getElementById('login-link');
const dashboardLink = document.getElementById('dashboard-link');

if (navbarToken) {

    loginLink.style.display = 'none';
    dashboardLink.style.display = 'inline-block';

} else {

    loginLink.style.display = 'inline-block';
    dashboardLink.style.display = 'none';

}