'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import ProtectedRoute from '@/components/ProtectedRoute';
import { fetchWithAuth } from '../../lib/api';

interface UserProfile {
    email: string;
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

export default function ProfilePage() {
    const { data, error, mutate } = useSWR<UserProfile>('/profile/', fetcher);
    const [formData, setFormData] = useState<UserProfile | null>(null);
    const [statusMsg, setStatusMsg] = useState('');

    useEffect(() => {
        if (data) setFormData(data as UserProfile);
    }, [data]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (formData) {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMsg('Сохранение...');
        try {
            const result = await fetchWithAuth('/profile/', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            setStatusMsg('Данные успешно сохранены');
            mutate(result);
        } catch (err) {
            setStatusMsg(`Ошибка: ${err instanceof Error ? err.message : 'Неизвестная ошибка'}`);
        }
    };

    if (error) return <div className="p-8 text-red-600">Ошибка загрузки профиля</div>;
    if (!formData) return <div className="p-8 text-black">Загрузка данных...</div>;

    return (
        <ProtectedRoute>
            <main className="p-8 bg-gray-50 min-h-screen text-black">
                <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-sm border">
                    <h1 className="text-2xl font-bold mb-6">Реквизиты компании</h1>
                    
                    {statusMsg && (
                        <div className={`mb-6 p-4 rounded-md border ${statusMsg.includes('успешно') ? 'bg-green-50 text-green-800 border-green-200' : 'bg-blue-50 text-blue-800 border-blue-200'}`}>
                            {statusMsg}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email (Логин)</label>
                            <input type="email" name="email" value={formData.email} disabled className="w-full px-4 py-2 border rounded-md bg-gray-100 text-gray-500 cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Название компании</label>
                            <input type="text" name="company_name" value={formData.company_name || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ИНН</label>
                                <input type="text" name="inn" value={formData.inn || ''} onChange={handleChange} pattern="^(\d{10}|\d{12})$" title="ИНН должен состоять из 10 или 12 цифр" className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                                <p className="text-xs text-gray-500 mt-1">10 или 12 цифр</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ОГРН / ОГРНИП</label>
                                <input type="text" name="ogrn" value={formData.ogrn || ''} onChange={handleChange} pattern="^(\d{13}|\d{15})$" title="ОГРН должен состоять из 13 или 15 цифр" className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                                <p className="text-xs text-gray-500 mt-1">13 или 15 цифр</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
                            <input type="tel" name="phone" value={formData.phone || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                            <p className="text-xs text-gray-500 mt-1">В формате +7 (XXX) XXX-XX-XX или цифрами</p>
                        </div>
                        
                        <h2 className="text-lg font-bold mt-8 mb-4 border-b pb-2">Банковские реквизиты</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Название банка</label>
                            <input type="text" name="bank_name" value={formData.bank_name || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">БИК</label>
                            <input type="text" name="bik" value={formData.bik || ''} onChange={handleChange} pattern="^\d{9}$" title="БИК должен состоять строго из 9 цифр" maxLength={9} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                            <p className="text-xs text-gray-500 mt-1">Строго 9 цифр</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Корреспондентский счет</label>
                            <input type="text" name="corr_account" value={formData.corr_account || ''} onChange={handleChange} pattern="^\d{20}$" title="Корр. счет должен состоять строго из 20 цифр" maxLength={20} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                            <p className="text-xs text-gray-500 mt-1">Строго 20 цифр</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Расчетный счет</label>
                            <input type="text" name="bank_account" value={formData.bank_account || ''} onChange={handleChange} pattern="^\d{20}$" title="Расчетный счет должен состоять строго из 20 цифр" maxLength={20} className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" required />
                            <p className="text-xs text-gray-500 mt-1">Строго 20 цифр</p>
                        </div>

                        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 font-bold mt-6 transition shadow-sm">
                            Сохранить изменения
                        </button>
                    </form>
                </div>
            </main>
        </ProtectedRoute>
    );
}