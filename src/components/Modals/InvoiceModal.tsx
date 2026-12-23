'use client';

import PdfPreviewModal from '@/components/Modals/PdfPreviewModal';
import { useFetchInvoice } from '@/queries/use-orders';
import { getInvoiceNumber } from '@/utils/pdf-utils';

interface InvoiceModalProps {
    open: boolean;
    onClose: () => void;
    orderId: string;
}

export default function InvoiceModal({ open, onClose, orderId }: InvoiceModalProps) {
    const { data, isError, error, refetch } = useFetchInvoice(orderId, open);
    const invoiceNumber = getInvoiceNumber(orderId);

    return (
        <PdfPreviewModal
            open={open}
            onClose={onClose}
            title="Invoice"
            description={`${invoiceNumber} · A4 size`}
            filename={`${invoiceNumber}.pdf`}
            blob={data}
            errorMessage={isError ? error?.message || 'Failed to load the invoice' : undefined}
            onRetry={refetch}
            previewClassName="aspect-[210/297]"
        />
    );
}
