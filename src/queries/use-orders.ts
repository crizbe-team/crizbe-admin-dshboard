import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
    createOrder,
    getOrderList,
    getOrderDetail,
    getAdminOrderList,
    updateOrderStatus,
    bulkUpdateOrderStatus,
    getAdminOrderDetail,
    updateOrderTracking,
    getUserOrdersAdmin,
    getAdminSalesOverview,
    getAdminProductPerformance,
    getAdminVariantPerformance,
    getAdminDashboardOverview,
    getOrderInvoicePdf,
    getShippingLabelsPdf,
} from '../services/orders';

import { API_ENDPOINTS } from '../utils/api-endpoints';
import { downloadBlob, getInvoiceNumber } from '../utils/pdf-utils';

const {
    ORDER_LIST,
    ADMIN_ORDER_LIST,
    ORDER_DETAIL,
    ADMIN_ORDER_DETAIL,
    GET_USER_ORDERS_ADMIN,
    GET_ADMIN_SALES_OVERVIEW,
    GET_ADMIN_PRODUCT_PERFORMANCE,
    GET_ADMIN_VARIANT_PERFORMANCE,
    GET_ADMIN_DASHBOARD_OVERVIEW,
    ADMIN_SHIPPING_LABELS,
    ORDER_INVOICE,
} = API_ENDPOINTS;

export const useCreateOrder = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, any>({
        mutationFn: (data: any) => createOrder(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [ORDER_LIST] });
        },
    });
};

export const useFetchOrders = (params?: any) => {
    return useQuery<any>({
        queryKey: [ORDER_LIST, params],
        queryFn: () => getOrderList(params),
    });
};

export const useFetchInfiniteOrders = (params?: any) => {
    return useInfiniteQuery<any>({
        queryKey: [ORDER_LIST, 'infinite', params],
        queryFn: ({ pageParam = 1 }) =>
            getOrderList({ ...params, page: pageParam }),
        initialPageParam: 1,
        getNextPageParam: (lastPage: any) => {
            const pagination = lastPage?.pagination;
            if (pagination?.has_next && pagination?.next_page_number) {
                return pagination.next_page_number;
            }
            return undefined;
        },
    });
};

export const useFetchOrderDetail = (id: string) => {
    return useQuery<any>({
        queryKey: [ORDER_DETAIL, id],
        queryFn: () => getOrderDetail(id),
        enabled: !!id,
    });
};

export const useDownloadInvoice = () => {
    return useMutation<Blob, { message?: string }, string>({
        mutationFn: (orderId) => getOrderInvoicePdf(orderId),
        onSuccess: (blob, orderId) => downloadBlob(blob, `${getInvoiceNumber(orderId)}.pdf`),
    });
};

export const useFetchInvoice = (orderId: string, enabled: boolean) => {
    return useQuery<Blob, { message?: string }>({
        queryKey: [ORDER_INVOICE, orderId],
        queryFn: () => getOrderInvoicePdf(orderId),
        enabled: enabled && !!orderId,
        // Always print current order data, and keep the preview stable while it is open
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
    });
};

export const useFetchShippingLabels = (orderIds: string[], enabled: boolean) => {
    return useQuery<Blob, { message?: string }>({
        queryKey: [ADMIN_SHIPPING_LABELS, orderIds],
        queryFn: () => getShippingLabelsPdf(orderIds),
        enabled: enabled && orderIds.length > 0,
        // Always print current order data, and keep the preview stable while it is open
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
    });
};

export const useFetchAdminOrders = (params?: any) => {
    return useQuery<any>({
        queryKey: [ADMIN_ORDER_LIST, params],
        queryFn: () => getAdminOrderList(params),
    });
};

export const useFetchAdminOrderDetail = (id: string) => {
    return useQuery<any>({
        queryKey: [ADMIN_ORDER_DETAIL, id],
        queryFn: () => getAdminOrderDetail(id),
        enabled: !!id,
    });
};

export const useFetchUserOrdersAdmin = (userId: string, params?: any) => {
    return useQuery<any>({
        queryKey: [GET_USER_ORDERS_ADMIN, userId, params],
        queryFn: () => getUserOrdersAdmin(userId, params),
        enabled: !!userId,
    });
};

export const useUpdateOrderStatus = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, { id: string; status: string }>({
        mutationFn: ({ id, status }) => updateOrderStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_LIST] });
            queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL] });
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_DETAIL] });
        },
    });
};

export const useBulkUpdateOrderStatus = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, { order_ids: string[]; status: string }>({
        mutationFn: ({ order_ids, status }) => bulkUpdateOrderStatus(order_ids, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_LIST] });
            queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL] });
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_DETAIL] });
        },
    });
};

export const useUpdateOrderTracking = () => {
    const queryClient = useQueryClient();
    return useMutation<any, any, { id: string; tracking_number: string }>({
        mutationFn: ({ id, tracking_number }) => updateOrderTracking(id, tracking_number),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_LIST] });
            queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL] });
            queryClient.invalidateQueries({ queryKey: [ADMIN_ORDER_DETAIL] });
        },
    });
};

export const useFetchAdminSalesOverview = (params?: any) => {
    return useQuery<any>({
        queryKey: [GET_ADMIN_SALES_OVERVIEW, params],
        queryFn: () => getAdminSalesOverview(params),
    });
};

export const useFetchProductPerformance = (productId: string, params?: any) => {
    return useQuery<any>({
        queryKey: [GET_ADMIN_PRODUCT_PERFORMANCE, productId, params],
        queryFn: () => getAdminProductPerformance(productId, params),
        enabled: !!productId,
    });
};

export const useFetchVariantPerformance = (variantId: string, params?: any) => {
    return useQuery<any>({
        queryKey: [GET_ADMIN_VARIANT_PERFORMANCE, variantId, params],
        queryFn: () => getAdminVariantPerformance(variantId, params),
        enabled: !!variantId,
    });
};

export const useFetchAdminDashboardOverview = (params?: any) => {
    return useQuery<any>({
        queryKey: [GET_ADMIN_DASHBOARD_OVERVIEW, params],
        queryFn: () => getAdminDashboardOverview(params),
    });
};
