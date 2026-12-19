
// ***************************************************
//              My Orders JavaScript
// ***************************************************

const ordersContainer = document.getElementById('orders-container');


// ***************************************************
//              Fetch My Orders
// ***************************************************

async function fetchMyOrders() {

    try {

        const response = await authFetch(
            `${BASE_URL}api/auth/my/orders/`
        );

        if (!response) return;

        if (!response.ok) {
            throw new Error('Unable to fetch orders');
        }

        const data = await response.json();

        // Supports normal list and DRF pagination
        const orders = Array.isArray(data) ? data : data.results;

        displayOrders(orders || []);

    }

    catch (error) {

        console.error(error);

        ordersContainer.innerHTML = `
            <tr>
                <td colspan="4">Failed to load orders.</td>
            </tr>
        `;

    }

}


// ***************************************************
//              Display Orders
// ***************************************************

function displayOrders(orders) {

    ordersContainer.innerHTML = '';

    if (orders.length === 0) {

        ordersContainer.innerHTML = `
            <tr>
                <td colspan="4">You have no orders yet.</td>
            </tr>
        `;

        return;
    }

    orders.forEach(order => {

        const row = document.createElement('tr');

        const orderDate = new Date(order.created_at);

        const formattedDate = orderDate.toLocaleDateString();

        const orderId = document.createElement('td');
        orderId.textContent = `#${order.id}`;

        const date = document.createElement('td');
        date.textContent = formattedDate;

        const total = document.createElement('td');
        total.textContent = `Rs. ${Number(order.total_price).toFixed(2)}`;

        const status = document.createElement('td');
        status.textContent = order.status;

        status.className = `order-status ${String(order.status).toLowerCase()}`;

        row.append(orderId, date, total, status);

        ordersContainer.appendChild(row);

    });

}


// ***************************************************
//              Load Orders
// ***************************************************

if (ordersContainer) {
    fetchMyOrders();
}



// ***************************************************
//              User Profile JavaScript
// ***************************************************

async function fetchUserProfile() {

    try {

        const response = await authFetch(
            `${BASE_URL}api/auth/my/profile/`
        );

        if (!response) return;

        if (!response.ok) {
            throw new Error('Unable to fetch profile');
        }

        const user = await response.json();

        // Display User Information

        document.getElementById('username').textContent =
            user.username || 'Not Available';

        document.getElementById('first-name').textContent =
            user.first_name || 'Not Available';

        document.getElementById('last-name').textContent =
            user.last_name || 'Not Available';

        document.getElementById('email').textContent =
            user.email || 'Not Available';

    }

    catch (error) {

        console.error('Profile Error:', error);

        document.getElementById('username').textContent = 'Failed to load';

        document.getElementById('first-name').textContent = 'Failed to load';

        document.getElementById('last-name').textContent = 'Failed to load';

        document.getElementById('email').textContent = 'Failed to load';

    }

}


// ***************************************************
//              Load Profile
// ***************************************************

if (document.getElementById('username')) {
    fetchUserProfile();
}
