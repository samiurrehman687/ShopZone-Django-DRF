const API_URL = `${BASE_URL}api/products/`;

const productcontainer = document.getElementById("product-container");
const loadingMessage = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");


async function fetchProducts() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });
        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        const products = data.slice(0, 16); // Get the first 16 products
        loadingMessage.style.display = "none";

        let productHTML = "";

        for (const product of products) {
            productHTML += `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.imageAlt}">
                    </div>
                    <div class="product-info">
                        <h3>${product.title}</h3>
                        <p>${product.description}</p>
                        <div class="product-bottom">
                            <span>${product.price}</span>
                            <button onclick="addToCart(${product.id})">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        productcontainer.innerHTML = productHTML;
    } catch (error) {
        loadingMessage.style.display = "none";
        errorMessage.style.display = "block";
    }
}


fetchProducts();



