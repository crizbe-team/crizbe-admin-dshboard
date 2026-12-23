'use client';

import PdfPreviewModal from '@/components/Modals/PdfPreviewModal';
import { useFetchShippingLabels } from '@/queries/use-orders';

interface ShippingLabelModalProps {
    open: boolean;
    onClose: () => void;
    orderIds: string[];
}

export default function ShippingLabelModal({ open, onClose, orderIds }: ShippingLabelModalProps) {
    const { data, isError, error, refetch } = useFetchShippingLabels(orderIds, open);
    const isBulk = orderIds.length > 1;

    return (
        <PdfPreviewModal
            open={open}
            onClose={onClose}
            title={isBulk ? `Shipping Labels (${orderIds.length})` : 'Shipping Label'}
            description="4 × 4 inch label. Printing does not change the order status."
            filename={
                isBulk
                    ? `shipping-labels-${orderIds.length}-orders.pdf`
                    : `shipping-label-${orderIds[0]?.slice(0, 8).toUpperCase()}.pdf`
            }
            blob={data}
            errorMessage={
                isError ? error?.message || 'Failed to load the shipping label' : undefined
            }
            onRetry={refetch}
            previewClassName="aspect-square"
        />
    );
}
