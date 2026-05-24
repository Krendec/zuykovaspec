from django.contrib import admin
from .models import User, Product, Certificate, Order, OrderItem

class CertificateInline(admin.TabularInline):
    model = Certificate
    extra = 1

# Добавлен класс для вывода товаров внутри заказа
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    # Поля только для чтения, чтобы случайно не изменить состав сформированного заказа
    readonly_fields = ('product', 'quantity', 'unit_price')

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'inn', 'company_name', 'role', 'is_active', 'is_staff')
    search_fields = ('email', 'inn', 'company_name')
    list_filter = ('role', 'is_active')

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('sku', 'name', 'price_per_item', 'price_per_pack', 'pack_quantity', 'is_active')
    search_fields = ('sku', 'name')
    list_filter = ('is_active',)
    inlines = [CertificateInline]

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'total_amount', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('id', 'user__inn', 'user__company_name')
    # Подключение таблицы товаров к странице заказа
    inlines = [OrderItemInline]

@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ('product', 'file')

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'product', 'quantity', 'unit_price')