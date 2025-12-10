export interface DatasetSummary {
    filename: string;
    rows: number;
    columns: number;
    column_names: string[];
    dtypes: Record<string, string>;
    missing_values: Record<string, number>;
    numeric_summary: Record<string, any>;
    head: any[];
}

export interface BusinessMetrics {
    metrics_available?: boolean;
    total_revenue: number;
    num_orders: number;
    avg_order_value: number;
    revenue_by_date: { date: string; revenue: number }[];
    revenue_by_category: { category: string; revenue: number }[];
    top_products: { product: string; revenue: number; quantity: number }[];
    fast_movers: { product: string; revenue: number; quantity: number }[];
    slow_movers: { product: string; revenue: number; quantity: number }[];
    category_performance?: {
        revenue_by_category: { category: string; revenue: number }[];
        quantity_by_category: { category: string; quantity: number }[];
        profit_concentration_category: { top_n: number; contribution_pct: number }[];
        best_category: string | null;
        worst_category: string | null;
    };
    profit_concentration_products?: {
        top_share_10_pct: number;
        top_share_20_pct: number;
        top_share_30_pct: number;
        top_n_products: { rank: number; product: string; revenue: number; share_pct: number }[];
        total_products: number;
    };
    revenue_trends?: {
        daily: { date: string; revenue: number }[];
        weekly: { year_week: string; revenue: number }[];
        monthly: { year_month: string; revenue: number }[];
        trend_direction: {
            weekly: "up" | "down" | "flat" | null;
            monthly: "up" | "down" | "flat" | null;
        };
    };
    best_category: string | null;
    best_product: string | null;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'agent';
    text: string;
    timestamp: Date;
}
