from django.urls import path
from django.views.generic import TemplateView
from frontend import views as v1

urlpatterns = [
    path('', v1.HomeView.as_view(), name='home'),
    path('product/', v1.ProductView.as_view(), name='f_product'),
    path('about/', v1.AboutView.as_view(), name='about'),
    path('contact/', v1.ContactView.as_view(), name='contact'),
    path('register/', v1.RegisterView.as_view(), name='register'),
    path('f/login/', v1.LoginView.as_view(), name='f_login'),
    path('dashboard/', v1.DashboardView.as_view(), name='dashboard'),
    path('cart/', v1.CartView.as_view(), name='cart'),
    path('checkout/', v1.CheckoutView.as_view(), name='checkout'),
    path('activation-success/', v1.activation_success,name='activation_success'),

    # Password reset urls
    path('forgot-password/', TemplateView.as_view(template_name='frontend/password_reset_form.html'), name='password_reset'),
    path('forgot-password/sent/', TemplateView.as_view(template_name='frontend/password_reset_done.html'), name='password_reset_done'),
    path('reset-password/<uid>/<token>/', TemplateView.as_view(template_name='frontend/password_reset_confirm.html'), name='password_reset_confirm'),
    path('reset/password/done/', TemplateView.as_view(template_name='frontend/password_reset_complete.html'), name='password_reset_complete'),
]