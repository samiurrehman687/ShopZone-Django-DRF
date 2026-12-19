from django.db import models
from django.contrib.auth import get_user_model
# Create your models here.


User = get_user_model()
# ******************************************
#             Product Model
# ******************************************

class Product(models.Model):

    title = models.CharField(max_length=255)

    image = models.ImageField(
        upload_to='products/'
    )
    description = models.TextField(max_length=1000)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    sold = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.title



# ******************************************
#             Cart Model
# ******************************************

class Cart(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='cart'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username}'s Cart"



# ******************************************
#             Cart Item Model
# ******************************************
class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items'
    )
    product = models.ForeignKey(
        'Product',
        on_delete=models.CASCADE
    )
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['cart', 'product'],
                name='unique_product_in_cart'
            )
        ]

    def __str__(self):
        return f"{self.product.title} - {self.quantity}"



# ******************************************
#             Order Model
# ******************************************
class Order(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='orders'
    )
    full_name = models.CharField(max_length=255)
    phone_no = models.CharField(max_length=20)
    address = models.TextField(max_length=500)
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.username}"



# ******************************************
#            Order Item Model
# ******************************************
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )
    product = models.ForeignKey(
        'Product',
        on_delete=models.PROTECT
    )
    product_name = models.CharField(max_length=255)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.product_name} - {self.quantity}"


#******************************************
#            About Model
#******************************************

class About(models.Model):
    title = models.CharField(max_length=255)
    image = models.ImageField(upload_to='about/')
    description = models.TextField(max_length=1500)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    

# ********************************************
#              ContactInfo
# ********************************************

class ContactInfo(models.Model):
    email = models.EmailField(max_length=255)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


#********************************************
#            ContactMessage Model
#********************************************

class ContactMessage(models.Model):
    name = models.CharField(max_length=255)
    email = models.EmailField(max_length=255)
    subject = models.CharField(max_length=255)
    message = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Message from {self.name} - {self.subject}"