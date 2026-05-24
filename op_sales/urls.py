from django.urls import path
from . import views

urlpatterns = [
    path('products/', views.product_list, name='product-list'),
    path('products/<uuid:pk>/', views.product_detail, name='product-detail'),
    path('1c/sync-products/', views.sync_products, name='sync-products'),
    path('orders/create/', views.create_order, name='create-order'),
    path('1c/update-orders/', views.update_order_statuses, name='update-orders'),
    path('orders/', views.order_history, name='order-history'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('profile/', views.user_profile, name='user-profile'),
    path('orders/<uuid:pk>/', views.order_detail, name='order-detail'),
]