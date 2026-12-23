export const handleApiResponse = <T = any>(response: any): T => {
    const { status_code, message, data, errors } = response?.data || {};

    if (status_code === 6000 || status_code === 200 || status_code === 201) {
        return response.data;
    }

    // Fallback for unwrapped responses (if status_code is missing but it's a success status)
    if (!status_code && response?.status >= 200 && response?.status < 300) {
        return {
            status_code: response.status,
            data: response.data,
            message: 'Success',
        } as any;
    }

    throw { message, errors };
};

/**
 * PDF endpoints return a file on success, but the usual JSON error payload on failure.
 * Because the request uses `responseType: 'blob'`, that JSON has to be read back out.
 */
export const handlePdfResponse = async (response: { data: Blob }): Promise<Blob> => {
    const blob = response?.data;
    if (blob?.type?.includes('application/pdf')) return blob;

    let message = 'Failed to load the PDF';
    try {
        message = JSON.parse(await blob.text())?.message || message;
    } catch {
        // Not JSON: keep the generic message
    }
    throw { message };
};
