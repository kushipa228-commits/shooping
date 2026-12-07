from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),          # Django's built-in admin panel
    path("api/", include("shop.urls")),
]
