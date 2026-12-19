from django.contrib import admin
from Api import models as m1
# Register your models here.


# ******************************************
#             Product Model
# ******************************************
@admin.register(m1.Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'sold')
    search_fields = ('title', 'description')

# ******************************************
#             Cart Model
# ******************************************
@admin.register(m1.Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('user', 'created_at')
    search_fields = ('user__username',)

# ******************************************
#             Cart Item Model
# ******************************************
@admin.register(m1.CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ('cart', 'product', 'quantity')
    search_fields = ('cart__user__username', 'product__title')

# ******************************************
#             Order Item Inline
# ******************************************

class OrderItemInline(admin.TabularInline):
    model = m1.OrderItem
    extra = 0
    can_delete = False



# ******************************************
#             Order Model
# ******************************************

@admin.register(m1.Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = ('user', 'status', 'created_at')

    search_fields = ('user__username', 'status')

    list_filter = ('status',)
    inlines = [OrderItemInline]


#******************************************
#             About Model
#******************************************
@admin.register(m1.About)
class AboutAdmin(admin.ModelAdmin):
    list_display = ('title', 'image', 'description')
    search_fields = ('title', 'description')


#******************************************
#             ContactInfo Model
#****************************************** 

@admin.register(m1.ContactInfo)
class ContactInfoAdmin(admin.ModelAdmin):
    list_display = ('email', 'phone', 'address')
    search_fields = ('email', 'phone',)
