'use client';

import { useEffect } from 'react';
import useSWR from 'swr';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '../../../../lib/api';

interface OrderItem { id: string; sku: string; name: string; quantity: number; unit_price: string; }
interface Order { id: string; created_at: string; total_amount: string; items: OrderItem[]; }
interface UserProfile { company_name: string; inn: string; ogrn: string; bank_name: string; bik: string; corr_account: string; bank_account: string; }

const fetcher = (url: string) => fetchWithAuth(url);

export default function InvoicePage() {
    const { id } = useParams();
    const { data: order, isLoading: orderLoading } = useSWR<Order>(`/orders/${id}/`, fetcher);
    const { data: profile, isLoading: profileLoading } = useSWR<UserProfile>('/profile/', fetcher);

    useEffect(() => {
        if (order && profile) {
            setTimeout(() => window.print(), 500);
        }
    }, [order, profile]);

    if (orderLoading || profileLoading) return <div className="p-8">Формирование счета...</div>;
    if (!order || !profile) return <div className="p-8 text-red-600">Ошибка загрузки данных</div>;

    const orderDate = new Date(order.created_at).toLocaleDateString('ru-RU');
    const totalAmount = Number(order.total_amount).toFixed(2);

    return (
        <div className="bg-white text-black p-8 font-sans text-sm max-w-4xl mx-auto print:p-0 print:m-0">
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page { margin: 0; }
                    body { 
                        background: white; 
                        padding: 15mm; 
                    }
                    .no-print { display: none !important; }
                }
            `}} />

            <div className="no-print mb-8">
                <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded font-medium">
                    Сохранить PDF / Печать
                </button>
                <button onClick={() => window.close()} className="ml-4 text-gray-600 hover:underline">
                    Закрыть вкладку
                </button>
            </div>

            <div className="border-b-2 border-black pb-4 mb-4">
                <div className="text-xs text-gray-600 mb-2">
                    Внимание! Оплата данного счета означает согласие с условиями поставки.
                </div>
                <table className="w-full border-collapse border border-black text-xs">
                    <tbody>
                        <tr>
                            <td className="border border-black p-2" colSpan={2} rowSpan={2}>
                                ПАО &quot;СБЕРБАНК&quot; г. Москва<br/>
                                <span className="text-[10px] text-gray-500">Банк получателя</span>
                            </td>
                            <td className="border border-black p-2 w-24">БИК</td>
                            <td className="border border-black p-2">044525225</td>
                        </tr>
                        <tr>
                            <td className="border border-black p-2">Сч. №</td>
                            <td className="border border-black p-2">30101810400000000225</td>
                        </tr>
                        <tr>
                            <td className="border border-black p-2 w-32">ИНН 253703464785</td>
                            <td className="border border-black p-2 w-32">КПП -</td>
                            <td className="border border-black p-2" rowSpan={2}>Сч. №</td>
                            <td className="border border-black p-2" rowSpan={2}>40702810123450101230</td>
                        </tr>
                        <tr>
                            <td className="border border-black p-2" colSpan={2}>
                                ИП Зуйкова Елена Вячеславовна (ZuykovaSpec)<br/>
                                <span className="text-[10px] text-gray-500">Получатель</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h1 className="text-2xl font-bold text-center mb-6 border-b-2 border-black pb-4">
                Счет на оплату № {order.id} от {orderDate}
            </h1>

            <div className="mb-6 grid grid-cols-[120px_1fr] gap-2">
                <div className="text-gray-600">Поставщик:</div>
                <div className="font-bold">ИП Зуйкова Елена Вячеславовна (ZuykovaSpec), ИНН 253703464785, ОГРНИП 316762700080364, 152170 Ярославская обл., п. Борисоглебский, ул. Вощажниковская, д. 13 а, тел. +79605432324</div>
                
                <div className="text-gray-600">Покупатель:</div>
                <div className="font-bold">{profile.company_name || 'Не указано'}, ИНН {profile.inn || 'Не указано'}, р/с {profile.bank_account || 'Не указано'}, в банке {profile.bank_name || 'Не указано'}</div>
            </div>

            <table className="w-full border-collapse border border-black mb-4">
                <thead>
                    <tr className="bg-gray-100 font-bold">
                        <th className="border border-black p-2 w-10 text-center">№</th>
                        <th className="border border-black p-2">Товар</th>
                        <th className="border border-black p-2 w-16 text-center">Кол-во</th>
                        <th className="border border-black p-2 w-16 text-center">Ед.</th>
                        <th className="border border-black p-2 w-28 text-right">Цена</th>
                        <th className="border border-black p-2 w-32 text-right">Сумма</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((item, index) => (
                        <tr key={item.id}>
                            <td className="border border-black p-2 text-center">{index + 1}</td>
                            <td className="border border-black p-2">{item.name} (арт. {item.sku})</td>
                            <td className="border border-black p-2 text-center">{item.quantity}</td>
                            <td className="border border-black p-2 text-center">уп</td>
                            <td className="border border-black p-2 text-right">{Number(item.unit_price).toFixed(2)}</td>
                            <td className="border border-black p-2 text-right">{(item.quantity * Number(item.unit_price)).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="flex justify-end font-bold text-lg mb-8">
                <div className="w-64 flex justify-between">
                    <span>Итого к оплате:</span>
                    <span>{totalAmount} ₽</span>
                </div>
            </div>

            <div className="border-t border-black pt-8 grid grid-cols-2 gap-16 mt-16">
                <div>
                    <div className="flex justify-between items-end border-b border-black mb-1 pb-1">
                        <span className="font-bold">Предприниматель</span>
                        <span className="text-gray-400 text-xs text-right w-32">/ Зуйкова Е.В. /</span>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between items-end border-b border-black mb-1 pb-1">
                        <span className="font-bold">Бухгалтер</span>
                        <span className="text-gray-400 text-xs text-right w-32">/ Зуйкова Е.В. /</span>
                    </div>
                </div>
            </div>
        </div>
    );
}