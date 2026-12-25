'use client';

import DashboardConfirmationModal from '@/components/Modals/DashboardConfirmationModal';
import { useDeleteStockHistory } from '@/queries/use-stock';
import { formatStockQuantity } from '@/utils/stock-utils';
import type { StockHistoryEntry } from '@/types/stock';

interface StockDeleteModalProps {
    /** The entry to delete. The modal is open while this is set. */
    entry: StockHistoryEntry | null;
    onClose: () => void;
    onDeleted: () => void;
    /** Offered instead when some of the stock is already used, so it can't be deleted */
    onEditInstead: (entry: StockHistoryEntry) => void;
}

export default function StockDeleteModal({
    entry,
    onClose,
    onDeleted,
    onEditInstead,
}: StockDeleteModalProps) {
    const { mutate: deleteStock, isPending } = useDeleteStockHistory();
    if (!entry) return null;

    const quantity = formatStockQuantity(entry.quantity);

    if (!entry.can_delete) {
        return (
            <DashboardConfirmationModal
                open
                variant="primary"
                title="Can't Delete This Entry"
                description={
                    entry.variant
                        ? 'Some of these units are already sold. You can lower the quantity instead, down to the number sold.'
                        : 'Some of this stock is already packed into variants. Reduce or delete the variant stock first, or lower this quantity instead.'
                }
                confirmText="Edit Instead"
                onClose={onClose}
                onConfirm={() => {
                    onClose();
                    onEditInstead(entry);
                }}
            />
        );
    }

    return (
        <DashboardConfirmationModal
            open
            title="Delete Stock Entry"
            description={
                entry.variant
                    ? `This removes ${quantity} units from the variant and returns their weight to bulk stock. It can't be undone.`
                    : `This removes ${quantity} kg from the product's total and available stock. It can't be undone.`
            }
            confirmText="Delete"
            isPending={isPending}
            onClose={onClose}
            onConfirm={() => deleteStock(entry.id, { onSuccess: onDeleted, onSettled: onClose })}
        />
    );
}
