from rest_framework import serializers
from .models import Product, Order, User, Certificate, OrderItem

class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = ['id', 'file']

class ProductSerializer(serializers.ModelSerializer):
    certificates = CertificateSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'sku', 'name', 'price_per_item', 'price_per_pack', 'pack_quantity', 'description', 'specifications', 'image', 'certificates', 'is_active']

class OrderItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='product.name', read_only=True)
    sku = serializers.CharField(source='product.sku', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'sku', 'name', 'quantity', 'unit_price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'status', 'total_amount', 'delivery_address', 'planned_delivery_date', 'delivery_type', 'tracking_number', 'created_at', 'items']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        # Email и password обязательны, для остальных полей добавляем extra_kwargs со значением required=False
        fields = ('email', 'password', 'inn', 'company_name', 'phone', 'ogrn', 
                  'bank_name', 'bik', 'corr_account', 'bank_account')
        extra_kwargs = {
            'inn': {'required': False, 'allow_blank': True},
            'company_name': {'required': False, 'allow_blank': True},
            'phone': {'required': False, 'allow_blank': True},
            'ogrn': {'required': False, 'allow_blank': True},
            'bank_name': {'required': False, 'allow_blank': True},
            'bik': {'required': False, 'allow_blank': True},
            'corr_account': {'required': False, 'allow_blank': True},
            'bank_account': {'required': False, 'allow_blank': True},
        }

    def create(self, validated_data):
        bank_name = validated_data.pop('bank_name', '')
        bik = validated_data.pop('bik', '')
        corr_account = validated_data.pop('corr_account', '')
        bank_account = validated_data.pop('bank_account', '')
        
        user = User.objects.create_user(**validated_data)
        user.bank_name = bank_name
        user.bik = bik
        user.corr_account = corr_account
        user.bank_account = bank_account
        user.save()
        return user
        
class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['email', 'inn', 'company_name', 'phone', 'ogrn', 'bank_name', 'bik', 'corr_account', 'bank_account']
        read_only_fields = ['email'] # Email изменять через этот эндпоинт нельзя

    def create(self, validated_data):
        bank_name = validated_data.pop('bank_name', '')
        bik = validated_data.pop('bik', '')
        corr_account = validated_data.pop('corr_account', '')
        bank_account = validated_data.pop('bank_account', '')
        
        user = User.objects.create_user(**validated_data)
        user.bank_name = bank_name
        user.bik = bik
        user.corr_account = corr_account
        user.bank_account = bank_account
        user.save()
        return user