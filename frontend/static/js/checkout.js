function checkCartLogin() {

    const token = localStorage.getItem("access_token");

    if (!token) {

        window.location.href = "/f/login/";
        return false;

    }
    return true;
}




// ***************************************************
//              Checkout JavaScript
// ***************************************************

const checkoutItems = document.getElementById('checkout-items');
const checkoutTotal = document.getElementById('checkout-total');
const checkoutForm = document.getElementById('checkout-form');
const checkoutMessage = document.getElementById('checkout-message');
const placeOrderBtn = document.getElementById('place-order-btn');


// ***************************************************
//              Get Authentication
// ***************************************************

function getAuthHeaders() {

    const accessToken = localStorage.getItem('access_token');

    const headers = {};

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return headers;
}


// ***************************************************
//              Fetch Cart Data
// ***************************************************

async function fetchCheckoutCart() {
    if (!checkCartLogin()) {
        return;
    }

    try {

        const response = await fetch(`${BASE_URL}api/auth/cart/`, {
            method: 'GET',
            headers: getAuthHeaders(),
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Unable to fetch cart data');
        }

        const cart = await response.json();

        displayCheckoutItems(cart.items);

    } 
    catch (error) {

        checkoutItems.innerHTML = '<p>Unable to load cart items.</p>';

    }

}


// ***************************************************
//              Display Cart Items
// ***************************************************

function displayCheckoutItems(items) {

    checkoutItems.innerHTML = '';

    let total = 0;

    if (!items || items.length === 0) {

        checkoutItems.innerHTML = '<p>Your cart is empty.</p>';

        checkoutTotal.textContent = 'Rs. 0.00';

        placeOrderBtn.disabled = true;

        return;
    }

    placeOrderBtn.disabled = false;

    items.forEach(item => {

        const product = item.product;

        const price = parseFloat(product.price);

        const quantity = item.quantity;

        const subtotal = price * quantity;

        total += subtotal;

        const itemDiv = document.createElement('div');

        itemDiv.className = 'checkout-item';

        const productInfo = document.createElement('div');
        productInfo.className = 'checkout-item-info';

        const productTitle = document.createElement('h4');
        productTitle.textContent = product.title;

        const productQuantity = document.createElement('p');
        productQuantity.textContent = `Quantity: ${quantity}`;

        const productPrice = document.createElement('p');
        productPrice.textContent = `Price: Rs. ${price.toFixed(2)}`;

        const subtotalPrice = document.createElement('div');
        subtotalPrice.className = 'checkout-item-price';
        subtotalPrice.textContent = `Rs. ${subtotal.toFixed(2)}`;

        productInfo.append(
            productTitle,
            productQuantity,
            productPrice
        );

        itemDiv.append(
            productInfo,
            subtotalPrice
        );

        checkoutItems.appendChild(itemDiv);

    });

    checkoutTotal.textContent = `Rs. ${total.toFixed(2)}`;

}


// ***************************************************
//              Place Order
// ***************************************************

checkoutForm.addEventListener('submit', async (e) => {

    e.preventDefault();

    const full_name = document.getElementById('full_name').value.trim();

    const phone_no = document.getElementById('phone_no').value.trim();

    const address = document.getElementById('address').value.trim();


    const orderData = {

        full_name: full_name,
        phone_no: phone_no,
        address: address

    };


    try {

        placeOrderBtn.disabled = true;

        placeOrderBtn.textContent = 'Placing Order...';

        checkoutMessage.textContent = '';


        const response = await fetch(`${BASE_URL}api/auth/checkout/`, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },

            credentials: 'include',

            body: JSON.stringify(orderData)

        });


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error || 'Order placement failed'
            );

        }


        // Order Successful
        checkoutMessage.textContent = 'Order placed successfully! Redirecting to dashboard...';
        checkoutMessage.style.color = 'green';
        setTimeout(() => {
            window.location.href = `/dashboard/`;
        }, 5000);



        // Clear Checkout Page

        checkoutForm.reset();

        checkoutItems.innerHTML = '<p>Your cart is empty.</p>';

        checkoutTotal.textContent = 'Rs. 0.00';


    }

    catch (error) {

        checkoutMessage.textContent = error.message;

        checkoutMessage.style.color = 'red';

    }

    finally {

        placeOrderBtn.disabled = false;

        placeOrderBtn.textContent = 'Place Order';

    }

});


// ***************************************************
//              Load Checkout
// ***************************************************

fetchCheckoutCart();
