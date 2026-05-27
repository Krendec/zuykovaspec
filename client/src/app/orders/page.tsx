'use client';

import useSWR from 'swr';
import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { fetchWithAuth } from '../../lib/api';

interface OrderItem {
    id: string;
    sku: string;
    name: string;
    quantity: number;
    unit_price: string;
}

interface Order {
    id: string;
    created_at: string;
    status: string;
    total_amount: string;
    delivery_address: string;
    delivery_type: string;
    tracking_number: string | null;
    planned_delivery_date: string | null;
    items: OrderItem[];
}

const fetcher = (url: string) => fetchWithAuth(url);

const STATUS_MAP: Record<string, { label: string; color: string }> = {
    'new': { label: 'Новый', color: 'bg-blue-100 text-blue-800' },
    'processing': { label: 'В сборке', color: 'bg-yellow-100 text-yellow-800' },
    'shipped': { label: 'Отправлен', color: 'bg-purple-100 text-purple-800' },
    'delivered': { label: 'Доставлен', color: 'bg-green-100 text-green-800' },
    'cancelled': { label: 'Отменен', color: 'bg-red-100 text-red-800' },
};

const DELIVERY_MAP: Record<string, string> = {
    'own_transport': 'Наш транспорт (бесплатно)',
    'transport_company': 'Транспортная компания',
};

export default function OrdersPage() {
    const { data: orders, error, isLoading } = useSWR<Order[]>('/orders/', fetcher, {
        refreshInterval: 5000 // Автообновление каждые 5 секунд
    });
    
    const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

    const toggleOrder = (orderId: string) => {
        setExpandedOrders(prev => {
            const next = new Set(prev);
            if (next.has(orderId)) {
                next.delete(orderId);
            } else {
                next.add(orderId);
            }
            return next;
        });
    };

    if (isLoading) return <div className="p-8 text-black">Загрузка истории заказов...</div>;
    if (error) return <div className="p-8 text-red-600">Ошибка загрузки</div>;

    return (
        <ProtectedRoute>
            <main className="p-8 bg-gray-50 min-h-screen text-black">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold mb-6">История заказов</h1>
                    
                    {!orders || orders.length === 0 ? (
                        <div className="bg-white p-8 rounded-lg shadow-sm border text-center text-gray-500">
                            Вы еще не делали заказов.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map(order => {
                                const isExpanded = expandedOrders.has(order.id);
                                const statusInfo = STATUS_MAP[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };
                                const orderDate = new Date(order.created_at).toLocaleDateString('ru-RU', {
                                    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                });

                                return (
                                    <div key={order.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                                        <div 
                                            className="p-5 cursor-pointer hover:bg-gray-50 flex flex-wrap justify-between items-center gap-4 transition"
                                            onClick={() => toggleOrder(order.id)}
                                        >
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="font-bold text-lg">Заказ №{order.id}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-500">{orderDate}</div>
                                            </div>
                                            
                                            <div className="text-right">
                                                <div className="font-bold text-lg text-blue-600">{Number(order.total_amount).toFixed(2)} ₽</div>
                                                <div className="text-sm text-blue-500 select-none">
                                                    {isExpanded ? 'Скрыть детали ↑' : 'Показать детали ↓'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 px-5 pb-5">
                                            <button 
                                                onClick={() => window.open(`/orders/${order.id}/invoice`, '_blank')}
                                                className="text-sm bg-blue-50 text-blue-700 font-medium px-4 py-2 rounded border border-blue-200 hover:bg-blue-100 transition flex items-center gap-2"
                                            >
                                                📄 Скачать счет (PDF)
                                            </button>
                                        </div>

                                        {isExpanded && (
                                            <div className="p-5 border-t bg-gray-50">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                    <div>
                                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Доставка</h3>
                                                        <p className="text-sm text-gray-800 mb-1 font-medium">{DELIVERY_MAP[order.delivery_type] || order.delivery_type}</p>
                                                        <p className="text-sm text-gray-600">{order.delivery_address}</p>
                                                        {order.planned_delivery_date && (
                                                            <p className="text-sm mt-2 text-gray-700">
                                                                <span className="text-gray-500">Планируемая дата: </span>
                                                                <span className="font-medium">{new Date(order.planned_delivery_date).toLocaleDateString('ru-RU')}</span>
                                                            </p>
                                                        )}
                                                        {order.tracking_number && (
                                                            <p className="text-sm mt-2">
                                                                <span className="text-gray-500">Трек-номер: </span>
                                                                <span className="font-mono bg-white px-1 py-0.5 border rounded">{order.tracking_number}</span>
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Состав заказа</h3>
                                                    <div className="bg-white border rounded-md divide-y">
                                                        {order.items && order.items.map(item => (
                                                            <div key={item.id} className="p-3 flex justify-between items-center text-sm">
                                                                <div>
                                                                    <p className="font-medium text-gray-800">{item.name}</p>
                                                                    <p className="text-xs text-gray-500">арт. {item.sku}</p>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-gray-600">{item.quantity} уп. x {Number(item.unit_price).toFixed(2)} ₽</p>
                                                                    <p className="font-medium text-gray-900">{(item.quantity * Number(item.unit_price)).toFixed(2)} ₽</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </ProtectedRoute>
    );
}