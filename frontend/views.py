from django.shortcuts import render
from django.views import View

# Create your views here.

class HomeView(View):
    def get(self, request):
        return render(request, 'frontend/home.html')

# Product view
class ProductView(View):
    def get(self, request):
        return render(request, 'frontend/products.html')

# About view
class AboutView(View):
    def get(self, request):
        return render(request, 'frontend/about.html')

# Contact view
class ContactView(View):
    def get(self, request):
        return render(request, 'frontend/contact.html')

# Register view
class RegisterView(View):
    def get(self, request):
        return render(request, 'frontend/register.html')
# Login view
class LoginView(View):
    def get(self, request):
        return render(request, 'frontend/login.html')

# Cart View
class CartView(View):
    def get(self, request):
        return render(request, 'frontend/cart.html')



# dashboard view
class DashboardView(View):
    def get(self, request):
        return render(request, 'frontend/dashboard.html')

# Checkout view
class CheckoutView(View):
    def get(self, request):
        return render(request, 'frontend/checkout.html')

# Activation success view
def activation_success(request):
    return render(request, 'frontend/activate_account.html')