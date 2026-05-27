'use client';

import useSWR from 'swr';
import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWithAuth } from '../lib/api';
import { RootState } from '../store';
import { addToCart, clearCart } from '../store/cartSlice';
import Link from 'next/link';

// Интерфейс для вложенных сертификатов
interface Certificate {
    id: string;
    file: string;
}

// Обновленный интерфейс под новую структуру бэкенда (с картинками и PDF)
interface Product {
    id: string;
    sku: string;
    name: string;
    price_per_item: string;
    price_per_pack: string;
    pack_quantity: number;
    description: string | null;
    specifications: {
        color?: string;
        fabric?: string;
        density?: string;
        lining?: string;
        insulation?: string;
        weight_un?: number;
        volume_un?: number;
        size?: string;
    };
    image: string | null; // Теперь image вместо image_url
    certificates: Certificate[]; // Массив сертификатов
    is_active: boolean;
}

const fetcher = (url: string) => fetchWithAuth(url);

// Функция для формирования правильного абсолютного пути к медиафайлам
const getMediaUrl = (path: string | null) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `http://127.0.0.1:8000${path}`;
};

export default function Home() {
    const dispatch = useDispatch();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const [address, setAddress] = useState('');
    const [orderStatus, setOrderStatus] = useState('');

    const { data: products, error, isLoading } = useSWR<Product[]>('/products/', fetcher);

    const totalCartAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = async () => {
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

            setOrderStatus(`Успех! Заказ №${result.order_id} создан. Доставка: ${result.delivery_type === 'own_transport' ? 'Бесплатная (наш транспорт)' : 'Транспортная компания (оплата при получении)'}`);
            dispatch(clearCart());
            setAddress('');
        } catch (err) {
            setOrderStatus(`Ошибка: ${err instanceof Error ? err.message : 'Неизвестная ошибка'}`);
        }
    };

    if (isLoading) return <div className="p-8 text-black">Загрузка каталога...</div>;
    
    if (error) {
        return <div className="p-8 text-red-600">Ошибка загрузки: {error instanceof Error ? error.message : 'Неизвестная ошибка'}</div>;
    }

    return (
        <ProtectedRoute>
            <main className="p-8 bg-gray-50 min-h-screen text-black">
                <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
                    
                    {/* Левая часть: Каталог товаров */}
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold mb-6">Каталог товаров</h1>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {products?.map((product) => {
                                const priceItem = Number(product.price_per_item);
                                const pricePack = Number(product.price_per_pack);

                                return (
                                    <div key={product.id} className="p-5 border rounded-lg shadow-sm bg-white flex flex-col justify-between">
                                        <div>
                                            {/* Блок с картинкой с применением getMediaUrl */}
                                            <Link href={`/products/${product.id}`} className="w-full h-48 block bg-gray-100 rounded-md mb-4 overflow-hidden flex items-center justify-center border border-gray-200 hover:opacity-90 transition">
                                                {product.image ? (
                                                    <>
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img 
                                                            src={getMediaUrl(product.image)} 
                                                            alt={product.name} 
                                                            className="w-full h-full object-contain p-2"
                                                        />
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">Нет фото</span>
                                                )}
                                            </Link>

                                            <div className="flex justify-between items-start">
                                                <Link href={`/products/${product.id}`} className="hover:text-blue-600 transition">
                                                    <h2 className="font-bold text-lg text-gray-900 leading-tight">{product.name}</h2>
                                                </Link>
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded whitespace-nowrap ml-2">
                                                    арт. {product.sku}
                                                </span>
                                            </div>
                                            
                                            {product.description && (
                                                <p className="text-gray-600 text-sm my-3 line-clamp-3">
                                                    {product.description}
                                                </p>
                                            )}

                                            {/* Технические характеристики */}
                                            {product.specifications && Object.keys(product.specifications).length > 0 && (
                                                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-md space-y-1 my-3">
                                                    {product.specifications.fabric && <div><strong>Ткань:</strong> {product.specifications.fabric}</div>}
                                                    {product.specifications.density && <div><strong>Плотность:</strong> {product.specifications.density}</div>}
                                                    {product.specifications.insulation && <div><strong>Утеплитель:</strong> {product.specifications.insulation}</div>}
                                                    {product.specifications.lining && <div><strong>Подкладка:</strong> {product.specifications.lining}</div>}
                                                </div>
                                            )}

                                            {/* Вывод PDF сертификатов с применением getMediaUrl */}
                                            {product.certificates && product.certificates.length > 0 && (
                                                <div className="mt-2 space-y-1">
                                                    {product.certificates.map((cert) => (
                                                        <a 
                                                            key={cert.id}
                                                            href={getMediaUrl(cert.file)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center text-xs text-blue-600 hover:underline font-medium"
                                                        >
                                                            📎 Сертификат соответствия (PDF)
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <div className="flex justify-between items-baseline mb-1">
                                                <span className="text-xs text-gray-500">Цена за 1 шт:</span>
                                                <span className="text-sm font-semibold text-gray-700">{priceItem.toFixed(2)} ₽</span>
                                            </div>
                                            <div className="flex justify-between items-baseline mb-4">
                                                <span className="text-sm text-gray-600 font-medium">Цена за упаковку ({product.pack_quantity} шт):</span>
                                                <span className="text-xl font-black text-blue-600">{pricePack.toFixed(2)} ₽</span>
                                            </div>
                                            
                                            <button 
                                                onClick={() => dispatch(addToCart({ 
                                                    sku: product.sku, 
                                                    name: product.name, 
                                                    price: pricePack 
                                                }))}
                                                className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 transition text-sm"
                                            >
                                                Добавить упаковку
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </main>
        </ProtectedRoute>
    );
}