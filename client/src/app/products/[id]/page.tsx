'use client';

import useSWR from 'swr';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useDispatch } from 'react-redux';
import { fetchWithAuth } from '@/lib/api';
import { addToCart } from '@/store/cartSlice';

interface Certificate {
    id: string;
    file: string;
}

interface Product {
    id: string;
    sku: string;
    name: string;
    price_per_item: string;
    price_per_pack: string;
    pack_quantity: number;
    description: string | null;
    specifications: {
        fabric?: string;
        density?: string;
        insulation?: string;
        lining?: string;
        size?: string;
    };
    image: string | null;
    certificates: Certificate[];
    is_active: boolean;
}

const fetcher = (url: string) => fetchWithAuth(url);

const getMediaUrl = (path: string | null) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `http://127.0.0.1:8000${path}`;
};

export default function ProductPage() {
    const { id } = useParams();
    const router = useRouter();
    const dispatch = useDispatch();

    const { data: product, error, isLoading } = useSWR<Product>(id ? `/products/${id}/` : null, fetcher);

    if (isLoading) return <div className="p-8 text-black">Загрузка данных товара...</div>;
    if (error) return <div className="p-8 text-red-600">Ошибка загрузки товара</div>;
    if (!product) return <div className="p-8 text-black">Товар не найден</div>;

    const priceItem = Number(product.price_per_item);
    const pricePack = Number(product.price_per_pack);

    return (
        <ProtectedRoute>
            <main className="p-8 bg-gray-50 min-h-screen text-black">
                <div className="max-w-5xl mx-auto bg-white p-8 rounded-lg shadow-sm border">
                    <button 
                        onClick={() => router.push('/')}
                        className="mb-6 text-sm text-blue-600 hover:underline flex items-center gap-1 font-medium"
                    >
                        ← Вернуться в каталог
                    </button>

                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Левая колонка: Изображение */}
                        <div className="w-full md:w-1/2 h-96 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center border">
                            {product.image ? (
                                <>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img 
                                        src={getMediaUrl(product.image)} 
                                        alt={product.name} 
                                        className="w-full h-full object-contain p-4"
                                    />
                                </>
                            ) : (
                                <span className="text-gray-400 text-sm">Нет фото</span>
                            )}
                        </div>

                        {/* Правая колонка: Информация */}
                        <div className="w-full md:w-1/2 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h1>
                                    <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded whitespace-nowrap ml-4 font-mono">
                                        арт. {product.sku}
                                    </span>
                                </div>

                                {product.description && (
                                    <div className="mb-6">
                                        <h2 className="text-sm font-semibold text-gray-700 mb-1">Описание:</h2>
                                        <p className="text-gray-600 text-sm whitespace-pre-line leading-relaxed">
                                            {product.description}
                                        </p>
                                    </div>
                                )}

                                {/* Технические характеристики в виде таблицы */}
                                {product.specifications && Object.keys(product.specifications).length > 0 && (
                                    <div className="mb-6">
                                        <h2 className="text-sm font-semibold text-gray-700 mb-2">Характеристики:</h2>
                                        <div className="text-xs border rounded-md divide-y bg-gray-50">
                                            {product.specifications.fabric && (
                                                <div className="flex justify-between p-2.5"><span className="text-gray-500">Ткань</span><span className="font-medium text-gray-800">{product.specifications.fabric}</span></div>
                                            )}
                                            {product.specifications.density && (
                                                <div className="flex justify-between p-2.5"><span className="text-gray-500">Плотность</span><span className="font-medium text-gray-800">{product.specifications.density}</span></div>
                                            )}
                                            {product.specifications.insulation && (
                                                <div className="flex justify-between p-2.5"><span className="text-gray-500">Утеплитель</span><span className="font-medium text-gray-800">{product.specifications.insulation}</span></div>
                                            )}
                                            {product.specifications.lining && (
                                                <div className="flex justify-between p-2.5"><span className="text-gray-500">Подкладка</span><span className="font-medium text-gray-800">{product.specifications.lining}</span></div>
                                            )}
                                            {product.specifications.size && (
                                                <div className="flex justify-between p-2.5"><span className="text-gray-500">Размер / Габариты</span><span className="font-medium text-gray-800">{product.specifications.size}</span></div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Сертификаты */}
                                {product.certificates && product.certificates.length > 0 && (
                                    <div className="mb-6">
                                        <h2 className="text-sm font-semibold text-gray-700 mb-1">Документация:</h2>
                                        <div className="space-y-1">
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
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                <div className="flex justify-between items-baseline mb-1">
                                    <span className="text-xs text-gray-500">Цена за 1 шт:</span>
                                    <span className="text-sm font-semibold text-gray-700">{priceItem.toFixed(2)} ₽</span>
                                </div>
                                <div className="flex justify-between items-baseline mb-4">
                                    <span className="text-sm text-gray-600 font-medium">Цена за упаковку ({product.pack_quantity} шт):</span>
                                    <span className="text-2xl font-black text-blue-600">{pricePack.toFixed(2)} ₽</span>
                                </div>
                                
                                <button 
                                    onClick={() => dispatch(addToCart({ 
                                        sku: product.sku, 
                                        name: product.name, 
                                        price: pricePack 
                                    }))}
                                    className="w-full bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 transition text-sm shadow-sm"
                                >
                                    Добавить упаковку в корзину
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </ProtectedRoute>
    );
}