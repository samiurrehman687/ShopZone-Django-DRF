from django.urls import path
from Api import views as v1

urlpatterns = [
    # Register and Activation URLs
    path('register/', v1.RegisterUser.as_view(), name='register'),
    # Activation URL
    path('activate/<uidb64>/<token>/', v1.ActivateUser.as_view(), name='activate'),
    # Login URL
    path('auth/login/', v1.LoginUser.as_view(), name='login'),
    # Refresh Token URL
    path('auth/refresh/', v1.RefreshTokenAPI.as_view(), name='refresh'),
    # Logout URL
    path('auth/logout/', v1.LogoutAPI.as_view(), name='logout'),
    # Password Reset URLs
    path('auth/forgot/password/', v1.ForgotPassword.as_view(), name='forgot_password'),
    path('auth/reset/password/<uidb64>/<token>/', v1.RestPassword.as_view(),name='reset_password'),
    # Product URLs
    path('products/', v1.ProductAPI.as_view(), name='products'),
    # Cart
    path('auth/cart/', v1.CartAPIView.as_view(), name='cart'),
    # Cart Items
    path('auth/cart/items/', v1.CartItemAPIView.as_view(),name='cart-add'),
    path('auth/cart/items/<int:pk>/', v1.CartItemAPIView.as_view(),name='cart-item'),
    # Orders
    path('auth/orders/', v1.OrderListAPIView.as_view(), name='orders'),
    path('auth/orders/<int:pk>/',v1.OrderDetailAPIView.as_view(),name='order-detail'),
    # Checkout
    path('auth/checkout/', v1.CheckoutAPIView.as_view(), name='checkout'),
    # My Orders
    path('auth/my/orders/', v1.MyOrderAPIView.as_view(), name='my-orders'),
    # Profile
    path('auth/my/profile/', v1.ProfileAPIView.as_view(), name='profile'),
    # About
    path('about/', v1.AboutAPIView.as_view(), name='about'),
    # ContactInfo
    path('contactinfo/', v1.ContactInfoAPIView.as_view(), name='contact_info'),
    # Edit Profile
    path('auth/edit/profile/', v1.EditProfileAPIView.as_view(), name='edit-profile'),
    
]