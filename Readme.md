## ShopZone – Full Stack E-Commerce Website

ShopZone is a full-stack e-commerce web application built using Django and Django REST Framework (DRF). It provides a REST API backend integrated with a JavaScript-based frontend to deliver an online shopping experience.

## Features

### Authentication

- User Registration
- JWT Authentication
- Login and Logout
- Email Account Activation
- Forgot Password and Reset Password
- User Profile Management

### Products

- Product Listing
- Product Details
- Product Images and Descriptions
- Admin-managed Product Management

### Shopping Cart

- Add Products to Cart
- Update Product Quantity
- Remove Items from Cart
- Dynamic Cart Count

### Customer Dashboard

- Customer Dashboard
- View Personal Profile Information
- Manage Customer Account
- Customer Order&#x20;

### Orders

- Checkout System
- Place Orders
- Order Status Management

## Technologies Used

**Backend:**

- Python
- Django
- Django REST Framework
- Simple JWT
- SQLite

**Frontend:**

- HTML5
- CSS3
- JavaScript
- Fetch API
- Async/Await

## Project Architecture

ShopZone uses Django REST Framework to handle backend operations through REST APIs. The frontend communicates with these APIs using JavaScript Fetch API.

JWT authentication is used to secure protected API endpoints and manage authenticated user requests.

## Logging & Error Monitoring

- Python logging configuration for application events.
- Error logging to help identify and debug application issues.
- Production logging configuration for monitoring application errors.

## Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/samiurrehman687/ShopZone-Django-DRF.git
cd ShopZone-Django-DRF
```

### 2. Create Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and configure the required Django settings, database and email credentials.

### 5. Run Migrations

```bash
python manage.py migrate
```

### 6. Create Superuser

```bash
python manage.py createsuperuser
```

### 7. Start Development Server

```bash
python manage.py runserver
```

Open the application:

[http://127.0.0.1:8000/](http://127.0.0.1:8000/)

## API Integration

The frontend communicates with Django REST Framework APIs using JavaScript Fetch API.

API endpoints cover authentication, products, cart and order management.

## Admin Panel

Access the Django admin panel:

[http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)

## Developer

**Project:** ShopZone
**Backend:** Django REST Framework
**Frontend:** HTML, CSS and JavaScript
