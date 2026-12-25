export interface StockHistoryEntry {
    id: string;
    variant: string | null;
    variant_name?: string;
    quantity: string;
    type: 'Addition' | 'Subtraction';
    notes: string | null;
    created_at: string;
    /** Quantity before the last correction, when the entry has been edited */
    previous_quantity: string | null;
    edited_at: string | null;
    can_edit: boolean;
    /** False once any of the stock is packed (bulk) or sold (variant) */
    can_delete: boolean;
    /** Lowest and highest quantity this entry can be corrected to right now */
    min_quantity: number | string | null;
    max_quantity: number | string | null;
}

export interface UpdateStockHistoryPayload {
    id: string;
    quantity: number;
    notes: string;
}

export interface VariantStock {
    id: string;
    size: string;
    price: string;
    stock: number;
    sold: number;
    weight_per_unit: string;
}
