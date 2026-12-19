from django.contrib.auth.models import User
from rest_framework import serializers
from Api import models as m1


# write code here

# **********************************************
#             User Serializer
# **********************************************
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User(**validated_data)
        user.set_password(password)  # HASH HERE
        user.is_active = False
        user.save()

        return user


# **********************************************
#             Product Serializer
# **********************************************

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = m1.Product
        fields = '__all__'

# **********************************************
#           Cart Item Serializer
# **********************************************
class CartItemSerializer(serializers.ModelSerializer):

    product = ProductSerializer(read_only=True)

    class Meta:
        model = m1.CartItem
        fields = ['id', 'product', 'quantity']

# *********************************************
#             Cart Serializer
# *********************************************
class CartSerializer(serializers.ModelSerializer):

    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = m1.Cart
        fields = ['id', 'items', 'created_at']


# *********************************************
#             Order Item Serializer
# *********************************************
class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = m1.OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'price',
            'quantity'
        ]


# *********************************************
#             Order  Serializer
# *********************************************
class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = m1.Order
        fields = [
            'id',
            'full_name',
            'phone_no',
            'address',
            'total_price',
            'status',
            'created_at',
            'items'
        ]


#*********************************************
#             About Serializer
#*********************************************
class AboutSerializer(serializers.ModelSerializer):

    class Meta:
        model = m1.About
        fields = [
            'id',
            'title',
            'image',
            'description',
            'created_at'
        ]     



#*********************************************
#             ContactInfo Serializer
#*********************************************
class ContactInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = m1.ContactInfo
        fields = [
            'email',
            'phone',
            'address',
        ]     

#*********************************************
#             ContactMessage Serializer    
#*********************************************
class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = m1.ContactMessage
        fields = [
            'name',
            'email',
            'subject',
            'message',
        ]

#*********************************************
#             EditProfile Serializer
#*********************************************
class EditProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name']