from django.db import transaction
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Product, Order, OrderItem
from .serializers import ProductSerializer, OrderSerializer, RegisterSerializer
from .serializers import UserProfileSerializer

@api_view(['GET'])
def product_list(request):
    products = Product.objects.filter(is_active=True)
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def product_detail(request, pk):
    product = get_object_or_404(Product, pk=pk, is_active=True)
    serializer = ProductSerializer(product)
    return Response(serializer.data)

@api_view(['POST'])
def sync_products(request):
    data = request.data.get('products', [])
    created_count = 0
    updated_count = 0

    for item in data:
        sku = item.get('sku')
        name = item.get('name')
        base_price = item.get('base_price')

        if not sku or not name:
            continue

        product, created = Product.objects.update_or_create(
            sku=sku,
            defaults={
                'name': name,
                'price_per_pack': base_price, # Заменено под новую модель
                'is_active': True
            }
        )
        if created:
            created_count += 1
        else:
            updated_count += 1

    return Response({
        'status': 'success',
        'created': created_count,
        'updated': updated_count
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    user = request.user
    delivery_address = request.data.get('delivery_address')
    items_data = request.data.get('items', [])

    if not items_data:
        return Response({'error': 'Не переданы товары'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        with transaction.atomic():
            addr_lower = delivery_address.lower() if delivery_address else ""
            is_local = 'ярослав' in addr_lower or 'москв' in addr_lower
            delivery_type = 'own_transport' if is_local else 'transport_company'

            order = Order.objects.create(
                user=user,
                delivery_address=delivery_address,
                delivery_type=delivery_type,
                status='new',
                total_amount=0
            )

            total_amount = 0
            for item in items_data:
                product = Product.objects.get(sku=item['sku'])
                quantity = int(item['quantity'])
                unit_price = product.price_per_pack # Исправлено: берем цену за упаковку

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=quantity,
                    unit_price=unit_price
                )
                total_amount += unit_price * quantity

            order.total_amount = total_amount
            order.save()

        return Response({
            'status': 'success', 
            'order_id': order.id, 
            'total_amount': total_amount,
            'delivery_type': delivery_type
        })

    except Product.DoesNotExist:
        return Response({'error': 'Один или несколько товаров не найдены'}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_order_statuses(request):
    data = request.data.get('orders', [])
    updated_count = 0

    for item in data:
        order_id = item.get('order_id')
        new_status = item.get('status')
        tracking_number = item.get('tracking_number')

        if not order_id or not new_status:
            continue

        try:
            order = Order.objects.get(id=order_id)
            order.status = new_status
            
            if tracking_number:
                order.tracking_number = tracking_number
                
            order.save()
            updated_count += 1
        except Order.DoesNotExist:
            continue

    return Response({
        'status': 'success',
        'updated': updated_count
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_history(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Пользователь успешно зарегистрирован"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user
    if request.method == 'GET':
        serializer = UserProfileSerializer(user)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = UserProfileSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):
    order = get_object_or_404(Order, pk=pk, user=request.user)
    serializer = OrderSerializer(order)
    return Response(serializer.data)