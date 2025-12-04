from django.contrib import admin
from django.urls import path, include  # <--- อย่าลืม import include

urlpatterns = [
    path('admin/', admin.site.urls),
    # บรรทัดนี้สำคัญมาก! ถ้าไม่มีบรรทัดนี้ มันจะหาทางไป api ไม่เจอ
    path('api/', include('recommendation.urls')), 
]