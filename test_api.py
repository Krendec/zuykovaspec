import requests

BASE_URL = 'http://127.0.0.1:8000/api'

# Данные твоего суперпользователя
credentials = {
    'email': 'admin@test.com',
    'password': '12345678' # Впиши реальный пароль
}

# 1. Получение JWT-токена
print("1. Авторизация...")
auth_response = requests.post(f'{BASE_URL}/token/', json=credentials)

if auth_response.status_code == 200:
    token = auth_response.json().get('access')
    print("Токен успешно получен.\n")
else:
    print(f"Ошибка авторизации: {auth_response.text}")
    exit()

# 2. Создание заказа с использованием токена
print("2. Оформление заказа...")
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}

order_payload = {
    "delivery_address": "г. Ярославль, ул. Свободы, д. 46",
    "items": [
        # Убедись, что товар с таким SKU существует в твоей БД. 
        # Если база пустая, сначала добавь товар через админку или эндпоинт 1C.
        {"sku": "SIZ-001", "quantity": 10} 
    ]
}

order_response = requests.post(f'{BASE_URL}/orders/create/', json=order_payload, headers=headers)

if order_response.status_code == 200:
    result = order_response.json()
    print(f"Успех! Заказ №{result['order_id']} создан.")
    print(f"Сумма заказа: {result['total_amount']}")
else:
    print(f"Ошибка создания заказа: {order_response.text}")

    # 3. Получение истории заказов
print("3. Получение истории заказов...")
history_response = requests.get(f'{BASE_URL}/orders/', headers=headers)

if history_response.status_code == 200:
    orders = history_response.json()
    print(f"Успешно получено заказов: {len(orders)}")
    for o in orders:
        print(f"- Заказ: {o['id']} | Статус: {o['status']} | Тип доставки: {o['delivery_type']} | Трек-номер: {o['tracking_number']}")
else:
    print(f"Ошибка получения истории: {history_response.text}")