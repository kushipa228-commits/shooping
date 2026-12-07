from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Count, Sum
from rest_framework import permissions, serializers, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import CartItem, Category, Order, OrderItem, Product
from .serializers import (CartItemSerializer, CategorySerializer, LoginSerializer, OrderSerializer,
                          ProductSerializer, RegisterSerializer)


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.method in permissions.SAFE_METHODS or bool(request.user and request.user.is_staff)


# ---- Auth -----------------------------------------------------------------
class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    permission_classes = [permissions.AllowAny]


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def register(request):
    s = RegisterSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    s.save()
    return Response({"detail": "Account created."}, status=201)


# ---- Catalog (Category + Product management) ------------------------------
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Product.objects.select_related("category")
        p = self.request.query_params
        if p.get("category"):
            qs = qs.filter(category_id=p["category"])
        if p.get("search"):
            qs = qs.filter(name__icontains=p["search"])
        return qs


# ---- Cart -------------------------------------------------------------------
class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user).select_related("product")

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        product = s.validated_data["product"]
        qty = s.validated_data.get("quantity", 1)
        item, _ = CartItem.objects.get_or_create(user=request.user, product=product, defaults={"quantity": 0})
        if item.quantity + qty > product.stock:
            if item.quantity == 0:
                item.delete()
            raise serializers.ValidationError({"quantity": f"Only {product.stock} in stock."})
        item.quantity += qty
        item.save()
        return Response(self.get_serializer(item).data, status=201)

    def perform_update(self, serializer):
        qty = serializer.validated_data.get("quantity", serializer.instance.quantity)
        if qty > serializer.instance.product.stock:
            raise serializers.ValidationError({"quantity": f"Only {serializer.instance.product.stock} in stock."})
        serializer.save()


# ---- Orders ------------------------------------------------------------------
class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "patch", "delete"]

    def get_queryset(self):
        qs = Order.objects.prefetch_related("items").select_related("user")
        return qs if self.request.user.is_staff else qs.filter(user=self.request.user)

    def get_permissions(self):
        if self.action in ("partial_update", "destroy"):
            return [permissions.IsAdminUser()]
        return super().get_permissions()

    def partial_update(self, request, *args, **kwargs):
        order = self.get_object()
        new = request.data.get("status")
        if new not in dict(Order.STATUS):
            raise serializers.ValidationError({"status": "Invalid status."})
        order.status = new
        order.save(update_fields=["status"])
        return Response(self.get_serializer(order).data)

    @transaction.atomic
    def create(self, request, *args, **kwargs):          # checkout
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        cart = list(CartItem.objects.select_for_update().filter(user=request.user).select_related("product"))
        if not cart:
            raise serializers.ValidationError({"detail": "Your cart is empty."})
        total = 0
        for c in cart:
            if c.quantity > c.product.stock:
                raise serializers.ValidationError({"detail": f"'{c.product.name}' has only {c.product.stock} left."})
            total += c.product.price * c.quantity
        order = Order.objects.create(user=request.user, total=total, **s.validated_data)
        for c in cart:
            OrderItem.objects.create(order=order, product=c.product, name=c.product.name, price=c.product.price, quantity=c.quantity)
            c.product.stock -= c.quantity
            c.product.save(update_fields=["stock"])
        CartItem.objects.filter(user=request.user).delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


# ---- Dashboards --------------------------------------------------------------
@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def admin_stats(request):
    return Response({
        "products": Product.objects.count(),
        "categories": Category.objects.count(),
        "customers": User.objects.filter(is_staff=False).count(),
        "orders": Order.objects.count(),
        "revenue": Order.objects.exclude(status="cancelled").aggregate(t=Sum("total"))["t"] or 0,
        "by_status": list(Order.objects.values("status").annotate(count=Count("id"))),
        "low_stock": ProductSerializer(Product.objects.filter(stock__lte=5)[:5], many=True).data,
    })


@api_view(["GET"])
def my_stats(request):
    qs = Order.objects.filter(user=request.user)
    return Response({
        "orders": qs.count(),
        "spent": qs.exclude(status="cancelled").aggregate(t=Sum("total"))["t"] or 0,
        "cart_items": CartItem.objects.filter(user=request.user).count(),
        "recent": OrderSerializer(qs[:3], many=True).data,
    })
