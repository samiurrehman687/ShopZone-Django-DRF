const About_URl = `${BASE_URL}api/about/`;
const PRODUCT_URL = `/product/`;

const aboutSection = document.getElementById('about-section');
const loadingElement = document.getElementById('loading');
const errorMessageElement = document.getElementById('error-message');


async function fetchAboutData() {
    try {
        const response = await fetch(About_URl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to fetch about data');
        }

        const data = await response.json();

        loadingElement.style.display = 'none';

        // Check if data is empty
        if (!data || !data.title) {
            aboutSection.innerHTML = '<p>About information not available.</p>';
            return;
        }

        aboutSection.innerHTML = `
            <div class="about-image">
                <img src="${data.image}" alt="${data.title}">
            </div>

            <div class="about-content">
                <h2>${data.title}</h2>
                <p>${data.description}</p>
                <a href="${PRODUCT_URL}" id="explore-button">Explore Products</a>
            </div>
        `;

    } catch (error) {
        loadingElement.style.display = 'none';

        errorMessageElement.textContent =data.message
        errorMessageElement.style.color = 'red';
    }
}

fetchAboutData();
