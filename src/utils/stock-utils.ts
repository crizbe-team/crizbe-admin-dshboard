/** Drops trailing zeros from API decimals: "10.000" -> "10", "2.500" -> "2.5" */
export const formatStockQuantity = (quantity: string | number | null | undefined): string =>
    String(Number(quantity ?? 0));
