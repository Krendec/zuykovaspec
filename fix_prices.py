import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from op_sales.models import Product

def fix_pricing():
    products = Product.objects.all()
    for product in products:
        # Текущая "цена за упаковку" (например, 185.00) становится ценой за 1 штуку
        product.price_per_item = product.price_per_pack
        
        # Настоящая цена упаковки = цена за 1 штуку * количество штук
        product.price_per_pack = product.price_per_item * product.pack_quantity
        
        product.save()
        print(f"[{product.sku}] {product.name} | 1 шт: {product.price_per_item} ₽ | Упаковка: {product.price_per_pack} ₽")

if __name__ == '__main__':
    fix_pricing()