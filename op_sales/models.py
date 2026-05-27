import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

class UserManager(BaseUserManager):
    def create_user(self, email, inn, company_name, password=None, **extra_fields):
        if not email:
            raise ValueError('Email является обязательным полем')
        email = self.normalize_email(email)
        user = self.model(email=email, inn=inn, company_name=company_name, **extra_fields)
        if password:
            user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, inn, company_name, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'manager')
        return self.create_user(email, inn, company_name, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('client', 'Client'),
        ('manager', 'Manager'),
        ('accountant', 'Accountant'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inn = models.CharField(max_length=12, unique=True)
    company_name = models.TextField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(max_length=255, unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='client')
    created_at = models.DateTimeField(auto_now_add=True)
    password = models.TextField(db_column='password_hash')
    ogrn = models.CharField(max_length=15, blank=True, null=True)  # ОГРН (13 или 15 знаков)
    bank_name = models.TextField(blank=True, null=True)          # Наименование банка
    bik = models.CharField(max_length=9, blank=True, null=True)    # БИК (9 знаков)
    corr_account = models.CharField(max_length=20, blank=True, null=True)  # Корр. счет (20 знаков)
    bank_account = models.CharField(max_length=20, blank=True, null=True)  # Расчетный счет (20 знаков)

    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['inn', 'company_name']

    class Meta:
        db_table = 'users'
        indexes = [
            models.Index(fields=['inn'], name='idx_users_inn'),
        ]

class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    sku = models.CharField(max_length=50, unique=True)
    name = models.TextField()
    gost = models.CharField(max_length=100, blank=True, null=True)
    
    price_per_item = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    price_per_pack = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    pack_quantity = models.IntegerField(default=1)
    
    description = models.TextField(blank=True, null=True)
    specifications = models.JSONField(default=dict, blank=True)
    
    # Изображение товара вместо image_url
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'products'
        indexes = [
            models.Index(fields=['sku'], name='idx_products_sku'),
        ]

    def __str__(self):
        return f"[{self.sku}] {self.name}"

class Certificate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='certificates', db_column='product_id')
    file = models.FileField(upload_to='certificates/', blank=True, null=True)

    class Meta:
        db_table = 'certificates'

class Order(models.Model):
    STATUS_CHOICES = [
        ('new', 'Новый'),
        ('processing', 'В сборке'),
        ('shipped', 'Отправлен'),
        ('delivered', 'Доставлен'),
        ('cancelled', 'Отменен'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.PROTECT, related_name='orders', db_column='user_id')
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='new')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    delivery_address = models.TextField(blank=True, null=True)
    delivery_type = models.CharField(max_length=30, blank=True, null=True) 
    tracking_number = models.CharField(max_length=100, blank=True, null=True)
    planned_delivery_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'orders'
        indexes = [
            models.Index(fields=['user'], name='idx_orders_user'),
        ]

class OrderItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items', db_column='order_id')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items', db_column='product_id')
    quantity = models.IntegerField()
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = 'order_items'
        constraints = [
            models.CheckConstraint(condition=models.Q(quantity__gt=0), name='quantity_greater_than_zero'),
        ]