'use client';

import { useMemo } from 'react';
import { Loader2, Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ModalWrapper } from '@/components/ui/ModalWrapper';
import { DashboardInput, DashboardTextarea } from '@/components/ui/DashboardFields';
import { useUpdateStockHistory } from '@/queries/use-stock';
import { createStockEditSchema, type StockEditFormData } from '@/validations/stock';
import { handleFormApiError } from '@/utils/form-error-handler';
import { formatStockQuantity } from '@/utils/stock-utils';
import type { StockHistoryEntry } from '@/types/stock';

interface StockEditModalProps {
    /** The entry to correct. The modal is open while this is set. */
    entry: StockHistoryEntry | null;
    onClose: () => void;
}

export default function StockEditModal({ entry, onClose }: StockEditModalProps) {
    return (
        <ModalWrapper open={!!entry} onClose={onClose}>
            {entry && <StockEditForm key={entry.id} entry={entry} onClose={onClose} />}
        </ModalWrapper>
    );
}

function StockEditForm({ entry, onClose }: { entry: StockHistoryEntry; onClose: () => void }) {
    const { mutate: updateStock, isPending } = useUpdateStockHistory();
    const isVariant = !!entry?.variant;
    const unit = isVariant ? 'units' : 'kg';
    const min = Number(entry?.min_quantity ?? 0);
    const max = entry?.max_quantity == null ? null : Number(entry.max_quantity);
    const schema = useMemo(() => createStockEditSchema({ isVariant, min, max }), [isVariant, min, max]);

    const {
        control,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<StockEditFormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            quantity: formatStockQuantity(entry?.quantity),
            notes: entry?.notes || '',
        },
    });

    const onSubmit = (data: StockEditFormData) => {
        updateStock(
            { id: entry.id, quantity: Number(data.quantity), notes: data.notes || '' },
            { onSuccess: onClose, onError: (error) => handleFormApiError(error, setError) }
        );
    };

    const serverError = errors.root?.serverError?.message;

    return (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 sm:p-8 w-[calc(100vw-2rem)] max-w-lg">
            <div className="flex items-center gap-3 mb-2">
                <Pencil className="w-5 h-5 text-[#E8BF7A]" />
                <h2 className="text-xl font-bold text-white font-bricolage">
                    {isVariant ? `Edit ${entry?.variant_name || 'Variant'} Stock` : 'Edit Bulk Stock'}
                </h2>
            </div>
            <p className="text-gray-400 text-xs mb-6">
                {isVariant
                    ? 'Fewer units returns the difference to bulk stock. More units takes it from bulk stock.'
                    : 'Correct the quantity that was added. Total and available stock update to match.'}
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {serverError && (
                    <div
                        role="alert"
                        className="bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold p-3 rounded-xl"
                    >
                        {serverError}
                    </div>
                )}

                <div>
                    <DashboardInput
                        name="quantity"
                        control={control}
                        type="number"
                        step={isVariant ? '1' : '0.001'}
                        label={isVariant ? 'Correct Quantity (Units)' : 'Correct Quantity (kg)'}
                        className="h-11"
                    />
                    <p className="mt-2 text-xs text-gray-400">
                        {isVariant
                            ? `Allowed: ${formatStockQuantity(min)} to ${formatStockQuantity(max)} ${unit}, based on units sold and bulk available.`
                            : min > 0.001
                              ? `Lowest allowed: ${formatStockQuantity(min)} ${unit}, because that much is already packed. To go lower, reduce the variant stock first.`
                              : 'Nothing from this batch is packed yet, so you can set any quantity.'}
                    </p>
                </div>

                <DashboardTextarea name="notes" control={control} rows={3} label="Notes (Optional)" />

                <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 h-11 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-semibold transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#9A7236] to-[#E8BF7A] text-[#1a1a1a] font-bold text-sm hover:brightness-110 shadow-lg transition flex items-center justify-center disabled:opacity-60"
                    >
                        {isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-label="Saving" />
                        ) : (
                            'Save Changes'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
