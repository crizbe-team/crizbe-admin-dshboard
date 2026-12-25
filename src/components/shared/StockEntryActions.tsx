'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { formatStockQuantity } from '@/utils/stock-utils';
import type { StockHistoryEntry } from '@/types/stock';

interface StockEntryActionsProps {
    entry: StockHistoryEntry;
    onEdit: (entry: StockHistoryEntry) => void;
    onDelete: (entry: StockHistoryEntry) => void;
}

const buttonClass =
    'inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF7A]';

/** Edit and delete buttons for a stock history row. Sales and packing rows have none. */
export default function StockEntryActions({ entry, onEdit, onDelete }: StockEntryActionsProps) {
    if (!entry?.can_edit) return null;

    const name = `entry of ${formatStockQuantity(entry.quantity)} ${entry.variant ? 'units' : 'kg'}`;

    return (
        <div className="flex items-center justify-end gap-2">
            <button
                type="button"
                onClick={() => onEdit(entry)}
                aria-label={`Edit ${name}`}
                title="Edit"
                className={buttonClass}
            >
                <Pencil className="w-4 h-4 text-[#E8BF7A]" />
            </button>
            <button
                type="button"
                onClick={() => onDelete(entry)}
                aria-label={`Delete ${name}`}
                title="Delete"
                className={buttonClass}
            >
                <Trash2 className="w-4 h-4 text-rose-400" />
            </button>
        </div>
    );
}
