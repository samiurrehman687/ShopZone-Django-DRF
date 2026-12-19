from tokenize import TokenError
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
import logging
logger = logging.getLogger("Api")

# *****************************************************
# Import Models, Serializers, and status
# *****************************************************
from django.contrib.auth.models import User
from Api import serializers as s1
from rest_framework import status
from Api import models as m1
from django.shortcuts import get_object_or_404
from django.db import transaction

# ******************************************************
#          View For Class Based View
# ******************************************************

from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

# *****************************************************
# Activation Link Generation Packages and also Email Sending Packages
# *****************************************************

from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.utils.encoding import force_bytes, force_str
from django.contrib.sites.shortcuts import get_current_site
from django.conf import settings
from django.core.mail import send_mail
from django.shortcuts import redirect

# Create your views here.

class RegisterUser(APIView):

    def post(self, request):

        serializer = s1.UserSerializer(data=request.data)

        if serializer.is_valid():

            username = serializer.validated_data['username']
            email = serializer.validated_data['email']

            if User.objects.filter(username=username).exists():

                logger.warning("Username already exists.")
                return Response(
                    {"message": "Username already exists."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if User.objects.filter(email=email).exists():
                logger.warning("Email already exists.")
                return Response(
                    {"message": "Email already exists."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            user =serializer.save(is_active=False)  # Set is_active to False until email activation
            logger.info("User registered successfully.")
            # Send activation email to the user

            self.send_activation_email(user, request)
            logger.info("Activation email sent successfully.")

            return Response({"message": "User registered successfully. Check you email for activation link."}, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # Email Send
    def send_activation_email(self, user, request):
        # Logic to send activation email to the user
        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))


        domain = get_current_site(request).domain
        activation_link = f"http://{domain}/api/activate/{uid}/{token}/"
        print("ACTIVATION LINK:", activation_link)

        send_mail(
            subject='Activate Your Account',
            message=f'Hi {user.username},\n\nActivate link:\n{activation_link}',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )


# ******************************************************
#            Activate User API View
# ******************************************************

class ActivateUser(APIView):

    def get(self, request, uidb64, token):

        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)

        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            user = None

        if user is not None and default_token_generator.check_token(user, token):

            if user.is_active:
                return redirect(
                    f"{settings.FRONTEND_URL}/activation-success/"
                )

            user.is_active = True
            user.save(update_fields=['is_active'])

            return redirect(
                f"{settings.FRONTEND_URL}/activation-success/"
            )

            logger.warning("Activation link is invalid or expired.")
        return Response(
            {"message": "Activation link is invalid or expired."},
            status=status.HTTP_400_BAD_REQUEST
        )


# *******************************************************
#               Login User API View
# *******************************************************

class LoginUser(TokenObtainPairView):
    pass


# *******************************************************
#               Refresh Token API View
# *******************************************************

class RefreshTokenAPI(TokenRefreshView):
    pass


# *******************************************************
#               Logout User API View
# *******************************************************

class LogoutAPI(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        refresh_token = request.data.get("refresh")

        if not refresh_token:

            logger.warning("Refresh token is required.")
            return Response(
                {
                    "message": "Refresh token is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()

            logger.info("Logout successful.")
            return Response(
                {
                    "message": "Logout successful."
                },
                status=status.HTTP_200_OK
            )

        except TokenError:
            logger.error("Error occurred while trying to blacklist the refresh token.")
            logger.warning("Invalid or expired refresh token.")
            return Response(
                {
                    "message": "Invalid or expired refresh token."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

# *******************************************************
#             Forget Password API View
# *******************************************************

class ForgotPassword(APIView):
    def post(self, request):
        email = request.data.get('email')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            logger.warning("User with this email does not exist.")
            return Response(
                {"message": "User with this email does not exist."},
                status=status.HTTP_404_NOT_FOUND
            )

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        domain = get_current_site(request).domain

        link = f'{settings.FRONTEND_URL}/reset-password/{uid}/{token}/'

        send_mail(
            "Reset Password",
            f"Click here to reset your password: {link}\n\n"
            "Note: This password reset link will expire in 10 minutes.",
            "your-email@gmail.com",
            [user.email]
        )
        logger.info("Password reset link sent successfully.")
        return Response(
            {"message": "Password reset link sent successfully."},
            status=status.HTTP_200_OK
        )

# *******************************************************
#             Reset Password API View
# *******************************************************

class RestPassword(APIView):

    def post(self, request, uidb64, token):

        password = request.data.get('new_password')

        if not password:
            logger.warning("Password is required.")
            return Response(
                {"message": "Password is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)

        except (User.DoesNotExist, ValueError, TypeError):
            logger.warning("Invalid user.")
            return Response(
                {"message": "Invalid user."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if default_token_generator.check_token(user, token):

            user.set_password(password)
            user.save()
            logger.info("Password reset successfully.")
            return Response(
                {"message": "Password reset successfully."},
                status=status.HTTP_200_OK
            )
        logger.warning("Invalid or expired reset token.")
        return Response(
            {"message": "Invalid or expired reset token."},
            status=status.HTTP_400_BAD_REQUEST
        )

# *******************************************************
#             Product API View
# *******************************************************

class ProductAPI(APIView):

    def get_permissions(self):
        if self.request.method == 'GET':
            return []
        return [IsAdminUser()]

    def get(self, request):

        products = m1.Product.objects.order_by('?')
        serializer = s1.ProductSerializer(products, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):

        serializer = s1.ProductSerializer(data=request.data)

        if serializer.is_valid():

            serializer.save()
            logging.info("Product created successfully.")
            return Response({
                "message": "Product created successfully.",
                "product": serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

# ******************************************
#              Cart API View
# ******************************************

class CartAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        cart, created = m1.Cart.objects.get_or_create(
            user=request.user
        )

        serializer = s1.CartSerializer(cart)

        return Response(serializer.data)


# ******************************************
#              CartItem API View
# ******************************************

class CartItemAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # Add Product To Cart
    def post(self, request):

        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)

        if not product_id:
            logger.warning("Product ID is required.")
            return Response(
                {"error": "Product ID is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            quantity = int(quantity)
            if quantity < 1:
                raise ValueError
        except (ValueError, TypeError):
            logger.warning
            return Response(
                {"error": "Invalid quantity"},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(
            m1.Product,
            id=product_id
        )

        cart, created = m1.Cart.objects.get_or_create(
            user=request.user
        )

        item, created = m1.CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )

        if not created:
            item.quantity += quantity
            item.save()
        logger.info("Product added to cart successfully.")
        return Response(
            {
                "message": "Product added to cart",
                "quantity": item.quantity
            },
            status=status.HTTP_201_CREATED
        )

    # Update Quantity
    def patch(self, request, pk):

        item = get_object_or_404(
            m1.CartItem,
            id=pk,
            cart__user=request.user
        )

        quantity = request.data.get('quantity')

        try:
            quantity = int(quantity)
            if quantity < 1:
                raise ValueError
        except (ValueError, TypeError):
            logger.warning("Quantity must be at least 1.")
            return Response(
                {"error": "Quantity must be at least 1"},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = quantity
        item.save()
        logger.info("Quantity updated successfully.")
        return Response({
            "message": "Quantity updated",
            "quantity": item.quantity
        })

    # Remove Product
    def delete(self, request, pk):

        item = get_object_or_404(
            m1.CartItem,
            id=pk,
            cart__user=request.user
        )

        item.delete()
        logger.warning("Product removed from cart.")
        return Response(
            {"message": "Product removed from cart"},
            status=status.HTTP_200_OK
        )
# ********************************************
#           order Api view
# ********************************************

class OrderListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = m1.Order.objects.filter(
            user=request.user
        ).prefetch_related('items').order_by('-created_at')

        serializer = s1.OrderSerializer(
            orders,
            many=True
        )

        return Response(serializer.data)

# ***************************************************
#              Order Item API View
# ***************************************************

class OrderDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        order = get_object_or_404(
            m1.Order.objects.prefetch_related('items'),
            id=pk,
            user=request.user
        )

        serializer = s1.OrderSerializer(order)

        return Response(serializer.data)

# ***************************************************
#              Checkout API View
# ***************************************************

class CheckoutAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        full_name = request.data.get('full_name')
        phone_no = request.data.get('phone_no')
        address = request.data.get('address')

        if not full_name or not phone_no or not address:
            logger.warning("All delivery fields are required.")
            return Response(
                {"error": "All delivery fields are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = get_object_or_404(
            m1.Cart,
            user=request.user
        )

        cart_items = list(
            cart.items.select_related('product').all()
        )
        

        if not cart_items:
            logger.warning("Cart is empty.")
            return Response(
                {"error": "Your cart is empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            total_price = sum(
                item.product.price * item.quantity
                for item in cart_items
            )

            order = m1.Order.objects.create(
                user=request.user,
                full_name=full_name,
                phone_no=phone_no,
                address=address,
                total_price=total_price
            )

            order_items = []

            for item in cart_items:

                order_items.append(
                    m1.OrderItem(
                        order=order,
                        product=item.product,
                        product_name=item.product.title,
                        price=item.product.price,
                        quantity=item.quantity
                    )
                )

            m1.OrderItem.objects.bulk_create(order_items)

            # Empty Cart
            cart.items.all().delete()

        serializer = s1.OrderSerializer(order)

        logger.info("Order placed successfully.")
        return Response(
            {
                "message": "Order placed successfully",
                "order": serializer.data
            },
            status=status.HTTP_201_CREATED
        )


# ***************************************************
#              My Order API View
# ***************************************************
class MyOrderAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = m1.Order.objects.filter(
            user=request.user
        ).prefetch_related('items').order_by('-created_at')

        serializer = s1.OrderSerializer(
            orders,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ***************************************************
#              Order Detail API View
# ***************************************************
class ProfileAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        serializer = s1.UserSerializer(user)

        return Response(serializer.data, status=status.HTTP_200_OK)


# ***************************************************
#                 About API View
# ***************************************************

class AboutAPIView(APIView):
    def get(self, request):
        about_info = m1.About.objects.first()
        serializer = s1.AboutSerializer(about_info)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ***************************************************
#                 Contact Info API View
# ***************************************************


class ContactInfoAPIView(APIView):

    def get(self, request):

        contact_info = m1.ContactInfo.objects.first()

        if not contact_info:
            logger.warning("Contact information not available.")
            return Response(
                {"message": "Contact information not available."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = s1.ContactInfoSerializer(contact_info)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


    def post(self, request):

        serializer = s1.ContactMessageSerializer(data=request.data)

        if serializer.is_valid():

            serializer.save()

            logger.info("Contact message sent successfully.")

            return Response(
                {
                    "message": "Contact message sent successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )
        logger.warning("Validation errors in contact message submission.")
        return Response(
            {
                "message": "Please correct the following errors.",
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )


#***************************************************
#             EditProfile API View
#***************************************************
class EditProfileAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request):

        serializer = s1.EditProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response({
                "message": "Profile updated successfully.",
                "user": serializer.data
            }, status=status.HTTP_200_OK)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )