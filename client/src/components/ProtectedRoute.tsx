'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('accessToken');

            if (!token) {
                router.replace('/login');
            } else {
                setIsAuthorized(true);
            }
            setIsLoading(false);
        };

        // Запускаем проверку
        checkAuth();
    }, [router]);

    // Пока идет проверка, показываем экран загрузки
    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 text-black">
                <div className="text-sm font-medium">Проверка авторизации...</div>
            </div>
        );
    }

    // Если авторизован — рендерим дочерние элементы
    return isAuthorized ? <>{children}</> : null;
}