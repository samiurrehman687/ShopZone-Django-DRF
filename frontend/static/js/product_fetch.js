
const ProductUrl = `${BASE_URL}api/products/`;
const CartItemUrl = `${BASE_URL}api/auth/cart/items/`;
const CartURL = `${BASE_URL}api/auth/cart/`;

const productContainer = document.getElementById("product-container");
const loadingIndicator = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");
const loadMoreBtn = document.getElementById("load-more");


// ****************************************
//              Check Login
// ****************************************

function checkCartLogin() {

    const token = localStorage.getItem("access_token");

    if (!token) {

        window.location.href = "/f/login/";
        return false;

    }

    return true;
}


// ****************************************
//              Fetch Products
// ****************************************

let allProducts = [];
let visibleProducts = 20;

async function fetchProducts() {

    if (!productContainer) return;

    try {

        const response = await fetch(ProductUrl, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        allProducts = await response.json();

        if (loadingIndicator) {
            loadingIndicator.style.display = "none";
        }

        displayProducts();

    }

    catch (error) {


        if (loadingIndicator) {
            loadingIndicator.style.display = "none";
        }

        if (errorMessage) {
            errorMessage.textContent =
                "Failed to fetch products. Please try again later.";
        }

    }
}


function displayProducts() {

    if (!productContainer) return;

    let productHTML = "";

    const products = allProducts.slice(0, visibleProducts);

    for (const product of products) {

        productHTML += `
            <div class="product-card">

                <div class="product-image">
                    <img src="${product.image}" alt="${product.title}">
                </div>

                <div class="product-info">

                    <h3>${product.title}</h3>

                    <p>These Projects or Fake Products</p>

                    <div class="product-bottom">

                        <span>$${product.price}</span>

                        <button onclick="addToCart(${product.id})">
                            Add to Cart
                        </button>

                    </div>

                </div>

            </div>
        `;
    }

    productContainer.innerHTML = productHTML;

    if (loadMoreBtn) {

        loadMoreBtn.style.display =
            visibleProducts >= allProducts.length ? "none" : "block";

    }
}


// ****************************************
//              Load More
// ****************************************

if (loadMoreBtn) {

    loadMoreBtn.addEventListener("click", function () {

        visibleProducts += 20;

        displayProducts();

    });

}


// ****************************************
//              Add To Cart
// ****************************************

async function addToCart(productId) {

    if (!checkCartLogin()) return;

    const token = localStorage.getItem("access_token");

    try {

        const response = await fetch(CartItemUrl, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                product_id: productId,
                quantity: 1
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Failed to add product");
        }

        alert(`Product added successfully! Total quantity: ${data.quantity}`);
        await window.updateCartCount();
        if (document.getElementById("cart-items")) {
            fetchCart();
        }

    }

    catch (error) {

        alert(error.message);

    }
}


// ****************************************
//              Fetch Cart
// ****************************************

async function fetchCart() {

    // Check Login First
    if (!checkCartLogin()) return;

    const cartContainer = document.getElementById("cart-items");
    const cartSummary = document.getElementById("cart-summary");

    if (!cartContainer) return;

    try {

        const token = localStorage.getItem("access_token");

        const response = await fetch(CartURL, {

            method: "GET",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }

        });

        if (!response.ok) {
            throw new Error("Failed to fetch cart");
        }

        const cart = await response.json();

        const items = cart.items || [];

        let cartHTML = "";
        let total = 0;

        if (items.length === 0) {

            cartContainer.innerHTML = "<h3>Your cart is empty!</h3>";

            if (cartSummary) {
                cartSummary.style.display = "none";
            }

            return;
        }

        for (const item of items) {

            const product = item.product;

            const price = parseFloat(product.price);
            const quantity = parseInt(item.quantity);

            const subtotal = price * quantity;

            total += subtotal;

            cartHTML += `
                <div class="cart-item">

                    <img src="${product.image}" alt="${product.title}">

                    <div class="cart-details">

                        <h3>${product.title}</h3>

                        <p>Price: Rs. ${price.toFixed(2)}</p>

                        <label>Quantity:</label>

                        <input
                            type="number"
                            min="1"
                            value="${quantity}"
                            onchange="updateQuantity(${item.id}, this.value)"
                        >

                        <p>
                            Subtotal: Rs.
                            ${subtotal.toFixed(2)}
                        </p>

                    </div>

                    <button
                        class="remove-btn"
                        onclick="removeCartItem(${item.id})">
                        Remove
                    </button>

                </div>
            `;
        }

        cartContainer.innerHTML = cartHTML;

        document.getElementById("cart-total").textContent =
            total.toFixed(2);

        if (cartSummary) {
            cartSummary.style.display = "block";
        }

    }

    catch (error) {


        cartContainer.innerHTML = "<p>Unable to load cart.</p>";

    }
}


// ****************************************
//              Update Quantity
// ****************************************

async function updateQuantity(itemId, quantity) {

    quantity = parseInt(quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {

        alert("Quantity must be at least 1.");

        fetchCart();

        return;
    }

    try {

        const token = localStorage.getItem("access_token");

        const response = await fetch(`${CartItemUrl}${itemId}/`, {

            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                quantity: quantity
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Quantity update failed");
        }

        await fetchCart();

    }

    catch (error) {


        alert(error.message);

        fetchCart();

    }

}


// ****************************************
//              Remove Cart Item
// ****************************************

async function removeCartItem(itemId) {

    const confirmRemove = confirm(
        "Are you sure you want to remove this product?"
    );

    if (!confirmRemove) return;

    try {

        const token = localStorage.getItem("access_token");

        const response = await fetch(`${CartItemUrl}${itemId}/`, {

            method: "DELETE",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Failed to remove product");
        }

        alert("Product removed successfully!");
        await window.updateCartCount();
        await fetchCart();

    }

    catch (error) {

        alert(error.message);

    }

}


// ****************************************
//              Load Products
// ****************************************

fetchProducts();


// ****************************************
//              Load Cart
// ****************************************

if (document.getElementById("cart-items")) {

    fetchCart();

}
