window.updateCartCount = async function () {
    const cartCount = document.getElementById("cart-count");
    if (!cartCount) return;

    const token = localStorage.getItem("access_token");

    if (!token) {
        cartCount.textContent = "0";
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}api/auth/cart/`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) return;

        const cart = await response.json();
        const items = cart.items || [];

        const totalQuantity = items.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

        cartCount.textContent = totalQuantity;

    } catch (error) {
        console.error("Cart count error:", error);
    }
};

document.addEventListener("DOMContentLoaded", updateCartCount);