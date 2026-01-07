from django.contrib import admin
from django.urls import path, include
from .health import health_check

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('medix_app.urls')),
    path('health/', health_check),
]
