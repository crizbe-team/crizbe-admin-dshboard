const PRINT_FRAME_ID = 'pdf-print-frame';
const URL_LIFETIME_MS = 60_000;

/** Same number the backend prints on the invoice. */
export const getInvoiceNumber = (orderId: string): string =>
    `INV-${orderId.slice(0, 8).toUpperCase()}`;

export const downloadBlob = (blob: Blob, filename: string): void => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), URL_LIFETIME_MS);
};

/** Opens the browser print dialog for a PDF without leaving the page. */
export const printPdfBlob = (blob: Blob): void => {
    // The frame must outlive the print dialog, so it is only cleaned up on the next print.
    const previous = document.getElementById(PRINT_FRAME_ID) as HTMLIFrameElement | null;
    if (previous) {
        URL.revokeObjectURL(previous.src);
        previous.remove();
    }

    const url = URL.createObjectURL(blob);
    const frame = document.createElement('iframe');
    frame.id = PRINT_FRAME_ID;
    frame.title = 'Print document';
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    frame.onload = () => {
        try {
            frame.contentWindow?.focus();
            frame.contentWindow?.print();
            // Give keyboard focus back to the page, so Escape still closes the open modal
            window.focus();
        } catch {
            // Some browsers block scripted printing of embedded PDFs: open it in a tab instead
            window.open(url, '_blank');
        }
    };
    frame.src = url;
    document.body.appendChild(frame);
};
