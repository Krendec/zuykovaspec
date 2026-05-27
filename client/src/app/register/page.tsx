'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '', password: '', company_name: '', inn: '', 
        ogrn: '', phone: '', bank_name: '', bik: '', 
        corr_account: '', bank_account: ''
    });
    const [errorMsg, setErrorMsg] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        
        try {
            const res = await fetch('http://127.0.0.1:8000/api/register/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            
            if (res.ok) {
                router.push('/login');
            } else {
                const data = await res.json();
                setErrorMsg(JSON.stringify(data));
            }
        } catch (err) {
            setErrorMsg('Ошибка соединения с сервером');
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-black">
            <div className="sm:mx-auto sm:w-full sm:max-w-xl">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Регистрация компании
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Обязательны только Email и Пароль. Реквизиты можно заполнить позже в профиле.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border">
                    {errorMsg && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
                            {errorMsg}
                        </div>
                    )}
                    
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-2 gap-4 border-b pb-6 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email *</label>
                                <input type="email" name="email" required onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Пароль *</label>
                                <input type="password" name="password" required onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Название компании</label>
                            <input type="text" name="company_name" onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">ИНН</label>
                                <input type="text" name="inn" onChange={handleChange} pattern="\d{10}|\d{12}" title="10 или 12 цифр" className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                                <p className="text-xs text-gray-500 mt-1">10 или 12 цифр</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">ОГРН / ОГРНИП</label>
                                <input type="text" name="ogrn" onChange={handleChange} pattern="\d{13}|\d{15}" title="13 или 15 цифр" className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                                <p className="text-xs text-gray-500 mt-1">13 или 15 цифр</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Телефон</label>
                            <input type="tel" name="phone" onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Название банка</label>
                            <input type="text" name="bank_name" onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">БИК</label>
                            <input type="text" name="bik" onChange={handleChange} pattern="\d{9}" maxLength={9} title="Строго 9 цифр" className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            <p className="text-xs text-gray-500 mt-1">Строго 9 цифр</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Корр. счет</label>
                            <input type="text" name="corr_account" onChange={handleChange} pattern="\d{20}" maxLength={20} title="Строго 20 цифр" className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            <p className="text-xs text-gray-500 mt-1">Строго 20 цифр</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Расчетный счет</label>
                            <input type="text" name="bank_account" onChange={handleChange} pattern="\d{20}" maxLength={20} title="Строго 20 цифр" className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                            <p className="text-xs text-gray-500 mt-1">Строго 20 цифр</p>
                        </div>

                        <div className="pt-2">
                            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                Зарегистрироваться
                            </button>
                        </div>

                        <div className="mt-4 text-center">
                            <span className="text-sm text-gray-600">Есть учетная запись? </span>
                            <Link href="/login" className="text-sm font-bold text-blue-600 hover:underline">
                                Войти
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
}