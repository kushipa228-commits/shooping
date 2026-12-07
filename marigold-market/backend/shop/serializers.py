import re
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import CartItem, Category, Order, OrderItem, Product


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ("username", "email", "password")

    def validate_username(self, v):
        if not re.fullmatch(r"[A-Za-z0-9_]{3,30}", v):
            raise serializers.ValidationError("Use 3–30 letters, numbers or underscores.")
        if User.objects.filter(username__iexact=v).exists():
            raise serializers.ValidationError("This username is taken.")
        return v

    def validate_email(self, v):
        if User.objects.filter(email__iexact=v).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return v

    def validate_password(self, v):
        validate_password(v)
        return v

    def create(self, data):
        return User.objects.create_user(**data)


class LoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {"username": self.user.username, "email": self.user.email, "is_staff": self.user.is_staff}
        return data


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:
        model = Category
        fields = ("id", "name", "description", "product_count")


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)

    class Meta:
        model = Product
        fields = ("id", "category", "category_name", "name", "description", "price", "stock", "image_url", "created_at")

    def validate_price(self, v):
        if v <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return v


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all(), source="product", write_only=True, required=False)

    class Meta:
        model = CartItem
        fields = ("id", "product", "product_id", "quantity")

    def validate_quantity(self, v):
        if v < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return v


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ("id", "name", "price", "quantity")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Order
        fields = ("id", "username", "full_name", "phone", "address", "city", "pincode", "total", "status", "created_at", "items")
        read_only_fields = ("total", "created_at", "status")

    def validate_phone(self, v):
        if not re.fullmatch(r"[6-9]\d{9}", v):
            raise serializers.ValidationError("Enter a valid 10-digit mobile number.")
        return v

    def validate_pincode(self, v):
        if not re.fullmatch(r"\d{6}", v):
            raise serializers.ValidationError("PIN code must be 6 digits.")
        return v
