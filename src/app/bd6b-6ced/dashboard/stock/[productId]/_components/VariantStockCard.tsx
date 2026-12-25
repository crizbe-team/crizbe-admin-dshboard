import Link from 'next/link';
import { ChevronRight, Package } from 'lucide-react';
import type { VariantStock } from '@/types/stock';

interface VariantStockCardProps {
    variant: VariantStock;
    href: string;
}

export default function VariantStockCard({ variant, href }: VariantStockCardProps) {
    const stock = variant?.stock ?? 0;
    const inStock = stock > 0;
    const packedWeight = Number((stock * Number(variant?.weight_per_unit ?? 0)).toFixed(3));

    const stats = [
        { label: 'In Stock', value: stock.toLocaleString(), unit: 'units' },
        { label: 'Sold', value: (variant?.sold ?? 0).toLocaleString(), unit: 'units' },
        { label: 'Weight', value: packedWeight.toLocaleString(), unit: 'kg' },
    ];

    return (
        <Link
            href={href}
            className="group block rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden transition-colors hover:border-[#E8BF7A]/40 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF7A]"
        >
            <div className="flex items-center gap-3.5 p-4">
                <div className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center bg-[#E8BF7A]/10 border border-[#E8BF7A]/20 text-[#E8BF7A]">
                    <Package className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-white font-bold font-bricolage text-lg leading-tight truncate">
                        {variant?.size}
                    </h3>
                    <p className="text-sm font-semibold text-[#E8BF7A] mt-0.5">
                        ₹{Number(variant?.price ?? 0).toFixed(2)}
                    </p>
                </div>
                <span
                    className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                        inStock
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {inStock ? 'In Stock' : 'Out of Stock'}
                </span>
                <ChevronRight className="shrink-0 w-4 h-4 text-gray-500 transition-colors group-hover:text-[#E8BF7A]" />
            </div>

            <dl className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-black/20">
                {stats.map((stat) => (
                    <div key={stat.label} className="px-4 py-3 min-w-0">
                        <dt className="text-[11px] font-medium text-gray-400 truncate">{stat.label}</dt>
                        <dd className="mt-0.5 text-base font-bold text-white tabular-nums">
                            {stat.value}{' '}
                            <span className="text-xs font-medium text-gray-400">{stat.unit}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </Link>
    );
}
