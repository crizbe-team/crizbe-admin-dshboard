import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

interface FormApiError {
    message?: string;
    errors?: Record<string, string[] | string>;
}

/**
 * Shows backend validation errors on the matching form fields, or as `root.serverError`
 * when the error isn't about a specific field.
 */
export const handleFormApiError = <T extends FieldValues>(
    error: unknown,
    setError: UseFormSetError<T>
) => {
    const { message, errors } = (error || {}) as FormApiError;
    const fieldErrors = Object.entries(errors || {});

    if (fieldErrors.length === 0) {
        setError('root.serverError', {
            type: 'server',
            message: message || 'Something went wrong. Please try again.',
        });
        return;
    }

    fieldErrors.forEach(([field, messages]) => {
        setError((field === 'non_field_errors' ? 'root.serverError' : field) as Path<T>, {
            type: 'server',
            message: Array.isArray(messages) ? messages[0] : messages,
        });
    });
};
