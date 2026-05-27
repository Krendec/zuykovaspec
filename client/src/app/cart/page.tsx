'use client';

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { clearCart } from '../../store/cartSlice';
import { fetchWithAuth } from '../../lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import useSWR from 'swr';

interface UserProfile {
    company_name: string;
    inn: string;
    ogrn: string;
    phone: string;
    bank_name: string;
    bik: string;
    corr_account: string;
    bank_account: string;
}

const fetcher = (url: string) => fetchWithAuth(url);

export default function CartPage() {
    const dispatch = useDispatch();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const [address, setAddress] = useState('');
    const [orderStatus, setOrderStatus] = useState('');
    const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

    // Загружаем профиль для проверки реквизитов
    const { data: profile, isLoading: profileLoading } = useSWR<UserProfile>('/profile/', fetcher);

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Валидация: все поля профиля должны быть заполнены
    const isProfileComplete = (prof: UserProfile | undefined): boolean => {
        if (!prof) return false;
        return !!(
            prof.company_name?.trim() &&
            prof.inn?.trim() &&
            prof.ogrn?.trim() &&
            prof.phone?.trim() &&
            prof.bank_name?.trim() &&
            prof.bik?.trim() &&
            prof.corr_account?.trim() &&
            prof.bank_account?.trim()
        );
    };

    const profileValid = isProfileComplete(profile);

    const handleCheckout = async () => {
        if (!profileValid) {
            alert('Необходимо полностью заполнить профиль в личном кабинете.');
            return;
        }

        if (!address) {
            alert('Укажите адрес доставки');
            return;
        }

        try {
            setOrderStatus('Оформление...');
            const payload = {
                delivery_address: address,
                items: cartItems.map(item => ({ sku: item.sku, quantity: item.quantity }))
            };

            const result = await fetchWithAuth('/orders/create/', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            // Получаем UUID созданного заказа
            const orderId = result.id || result.order_id;
            setCreatedOrderId(orderId);
            
            setOrderStatus(`Успех! Заказ создано.`);
            dispatch(clearCart());
            setAddress('');
        } catch (err) {
            setOrderStatus(`Ошибка: ${err instanceof Error ? err.message : 'Неизвестная ошибка'}`);
        }
    };

    return (
        <ProtectedRoute>
            <main className="p-8 bg-gray-50 min-h-screen text-black">
                <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-sm border">
                    <h1 className="text-2xl font-bold mb-6 border-b pb-4">Оформление заказа</h1>
                    
                    {profileLoading ? (
                        <p className="text-gray-500 mb-6">Проверка реквизитов компании...</p>
                    ) : !profileValid ? (
                        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-md mb-6">
                            <p className="font-bold mb-1">Оформление заказа недоступно</p>
                            <p className="text-sm">
                                Для формирования счета необходимо заполнить реквизиты организации. 
                                Перейдите в раздел <a href="/profile" className="font-bold text-blue-600 underline">Профиль</a> и заполнить все поля.
                            </p>
                        </div>
                    ) : null}

                    {cartItems.length === 0 && !createdOrderId ? (
                        <p className="text-gray-500">Корзина пуста. Добавьте товары из каталога.</p>
                    ) : cartItems.length > 0 ? (
                        <>
                            <div className="space-y-4 mb-6">
                                {cartItems.map((item) => (
                                    <div key={item.sku} className="flex justify-between items-center border-b pb-4">
                                        <div>
                                            <p className="font-bold text-gray-900">{item.name}</p>
                                            <p className="text-sm text-gray-500">Артикул: {item.sku}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-gray-600">{item.quantity} уп. x {item.price.toFixed(2)} ₽</p>
                                            <p className="font-bold text-gray-900">{(item.price * item.quantity).toFixed(2)} ₽</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-baseline font-bold text-xl mb-8 bg-blue-50 p-4 rounded-md">
                                <span className="text-blue-900">Итого к оплате:</span>
                                <span className="text-blue-700">{totalAmount.toFixed(2)} ₽</span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Адрес доставки</label>
                                    <input 
                                        type="text" 
                                        placeholder="Например: г. Ярославль, ул. Свободы, д. 46"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        disabled={!profileValid}
                                        className="w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    />
                                </div>
                                <button 
                                    onClick={handleCheckout}
                                    disabled={!profileValid}
                                    className="w-full bg-green-600 text-white py-3 rounded-md hover:bg-green-700 font-bold transition shadow-sm text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                                >
                                    Подтвердить заказ
                                </button>
                            </div>
                        </>
                    ) : null}

                    {orderStatus && (
                        <div className={`mt-6 p-4 rounded-md border ${orderStatus.includes('Успех') ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'} whitespace-pre-line`}>
                            {orderStatus}
                        </div>
                    )}

                    {createdOrderId && (
                        <div className="mt-6 bg-blue-50 border border-blue-200 p-6 rounded-md flex flex-col items-center gap-3 text-center">
                            <p className="text-blue-950 font-bold text-base">Заказ успешно оформлен!</p>
                            <p className="text-sm text-blue-800">Счет сгенерирован автоматически на основе реквизитов вашей компании.</p>
                            <button 
                                onClick={() => window.open(`/orders/${createdOrderId}/invoice`, '_blank')}
                                className="mt-2 bg-blue-600 text-white font-bold px-6 py-3 rounded-md hover:bg-blue-700 transition shadow-sm flex items-center gap-2 text-base"
                            >
                                📄 Посмотреть и скачать счет (PDF)
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </ProtectedRoute>
    );
}