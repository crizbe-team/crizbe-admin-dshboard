'use client';

import { useEffect, useRef } from 'react';
import { Download, Loader2, Printer } from 'lucide-react';
import { ModalWrapper } from '@/components/ui/ModalWrapper';
import { cn } from '@/lib/utils';
import { downloadBlob, printPdfBlob } from '@/utils/pdf-utils';

interface PdfPreviewModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description: string;
    filename: string;
    blob?: Blob;
    /** Set when the PDF could not be loaded */
    errorMessage?: string;
    onRetry: () => void;
    /** Shape of the preview area, matching the paper */
    previewClassName?: string;
}

function PdfFrame({ blob, title }: { blob: Blob; title: string }) {
    const frameRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        const url = URL.createObjectURL(blob);
        if (frameRef.current) {
            frameRef.current.src = `${url}#toolbar=0&navpanes=0&view=Fit`;
        }
        return () => URL.revokeObjectURL(url);
    }, [blob]);

    return <iframe ref={frameRef} title={`${title} preview`} className="w-full h-full" />;
}

export default function PdfPreviewModal({
    open,
    onClose,
    title,
    description,
    filename,
    blob,
    errorMessage,
    onRetry,
    previewClassName,
}: PdfPreviewModalProps) {
    return (
        <ModalWrapper open={open} onClose={onClose}>
            <div className="w-[min(520px,calc(100vw-32px))] bg-[#141414] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
                <div>
                    <h2 className="text-lg font-bold text-white font-bricolage">
                        {title}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                        {description}
                    </p>
                </div>

                <div className={cn(
                        'w-full max-h-[60vh] bg-white rounded-xl overflow-hidden flex items-center justify-center',
                        previewClassName
                    )}>
                    {blob ? (
                        <PdfFrame blob={blob} title={title} />
                    ) : errorMessage ? (
                        <div className="text-center px-6 space-y-3">
                            <p className="text-sm text-[#4E3325]">
                                {errorMessage}
                            </p>
                            <button
                                type="button"
                                onClick={onRetry}
                                className="text-sm font-bold text-[#9A7236] underline cursor-pointer"
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <Loader2
                            className="w-7 h-7 animate-spin text-[#C4994A]"
                            aria-label={`Loading ${title}`}
                        />
                    )}
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        disabled={!blob}
                        onClick={() => blob && downloadBlob(blob, filename)}
                        className="flex-1 h-11 bg-white/10 hover:bg-white/20 text-white border border-white/15 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4 text-[#E8BF7A]" /> Download
                    </button>
                    <button
                        type="button"
                        disabled={!blob}
                        onClick={() => blob && printPdfBlob(blob)}
                        className="flex-1 h-11 bg-gradient-to-r from-[#9A7236] to-[#E8BF7A] text-[#141414] rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Printer className="w-4 h-4" /> Print
                    </button>
                </div>
            </div>
        </ModalWrapper>
    );
}
