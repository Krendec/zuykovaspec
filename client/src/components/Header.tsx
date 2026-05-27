'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { RootState } from '../store';
import { logout } from '../store/authSlice';

export default function Header() {
    const router = useRouter();
    const pathname = usePathname();
    const dispatch = useDispatch();
    const token = useSelector((state: RootState) => state.auth.token);
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem('accessToken');
        router.push('/login');
    };

    if (!mounted || !token) return null;

    const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    const isActive = (path: string) => pathname === path;

    return (
        <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md print:hidden">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center space-x-8">
                    <span className="font-extrabold text-xl tracking-wide text-white uppercase">
                        ZuykovaSpec
                    </span>
                    <nav className="flex space-x-2 text-sm font-medium items-center">
                        <Link 
                            href="/" 
                            className={`px-3 py-2 rounded-md transition ${isActive('/') ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                        >
                            Каталог
                        </Link>
                        <Link 
                            href="/orders" 
                            className={`px-3 py-2 rounded-md transition ${isActive('/orders') ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                        >
                            История заказов
                        </Link>
                        <Link 
                            href="/profile" 
                            className={`px-3 py-2 rounded-md transition ${isActive('/profile') ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                        >
                            Профиль
                        </Link>
                    </nav>
                </div>
                <div className="flex items-center space-x-4">
                    <Link 
                        href="/cart" 
                        className="flex items-center bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition font-bold text-sm shadow-sm"
                    >
                        Корзина
                        {totalItems > 0 && (
                            <span className="ml-2 bg-white text-blue-900 text-xs px-2 py-0.5 rounded-full font-black">
                                {totalItems}
                            </span>
                        )}
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-slate-400 hover:text-red-400 transition px-3 py-2"
                    >
                        Выйти
                    </button>
                </div>
            </div>
        </header>
    );
}