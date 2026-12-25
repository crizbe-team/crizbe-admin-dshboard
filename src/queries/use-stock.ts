import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import {
    getStockList,
    getProductStock,
    getVariantStock,
    getStockHistory,
    createStock,
    getStockHistoryList,
    deleteStockHistory,
    updateStockHistory,
} from '../services/stock';
import { API_ENDPOINTS } from '../utils/api-endpoints';
import { toast } from '@/components/ui/Toast';
import type { UpdateStockHistoryPayload } from '../types/stock';

const {
    GET_STOCK_LIST,
    GET_PRODUCT_STOCK,
    GET_VARIANT_STOCK,
    GET_STOCK_HISTORY,
    GET_STOCK_HISTORY_LIST,
} = API_ENDPOINTS;

const invalidateStock = (queryClient: QueryClient) =>
    [
        GET_STOCK_LIST,
        GET_PRODUCT_STOCK,
        GET_VARIANT_STOCK,
        GET_STOCK_HISTORY,
        GET_STOCK_HISTORY_LIST,
    ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey: [queryKey] }));

export const useFetchStockList = (filters: any = {}) => {
    return useQuery<any>({
        queryKey: [GET_STOCK_LIST, filters],
        queryFn: () => getStockList(filters),
    });
};

export const useFetchStockHistoryList = (filters: any = {}) => {
    return useQuery<any>({
        queryKey: [GET_STOCK_HISTORY_LIST, filters],
        queryFn: () => getStockHistoryList(filters),
    });
};

export const useDeleteStockHistory = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, any>({
        mutationFn: (id: string | number) => deleteStockHistory(id),
        onSuccess: () => {
            toast.success('Stock entry deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to delete stock entry');
        },
        // Also after a refusal: it means stock moved since the page loaded
        onSettled: () => invalidateStock(queryClient),
    });
};

export const useUpdateStockHistory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: UpdateStockHistoryPayload) => updateStockHistory(data),
        onSuccess: () => {
            toast.success('Stock updated successfully');
        },
        // Also after a refusal: it means stock moved since the page loaded, so the limits are stale
        onSettled: () => invalidateStock(queryClient),
    });
};

export const useCreateStock = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, any>({
        mutationFn: (data: any) => createStock(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [GET_STOCK_LIST] });
            queryClient.invalidateQueries({ queryKey: [GET_STOCK_HISTORY_LIST] });
            queryClient.invalidateQueries({ queryKey: [GET_VARIANT_STOCK] });
            toast.success('Stock added successfully');
        },
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to add stock');
        },
    });
};

export const useFetchProductStock = (id: string) => {
    return useQuery<any>({
        queryKey: [GET_PRODUCT_STOCK, id],
        queryFn: () => getProductStock(id),
        enabled: !!id,
    });
};

export const useFetchVariantStock = (id: string, filters: any = {}) => {
    return useQuery<any>({
        queryKey: [GET_VARIANT_STOCK, id, filters],
        queryFn: () => getVariantStock(id, filters),
        enabled: !!id,
    });
};

export const useFetchStockHistory = (id: string) => {
    return useQuery<any>({
        queryKey: [GET_STOCK_HISTORY, id],
        queryFn: () => getStockHistory(id),
        enabled: !!id,
    });
};
