import pandas as pd
import numpy as np
from typing import Dict, Any

def summarize(df: pd.DataFrame) -> Dict[str, Any]:
    # 1. Basic Stats
    rows, cols = df.shape
    column_names = df.columns.tolist()
    
    # 2. Convert to Datetime where possible
    for col in column_names:
        if df[col].dtype == 'object':
            try:
                df[col] = pd.to_datetime(df[col], errors='ignore')
            except (ValueError, TypeError):
                pass

    # 3. Dtypes & Missing Values
    dtypes = {}
    missing_values = df.isnull().sum().to_dict()
    
    for col in column_names:
        dtype = df[col].dtype
        if np.issubdtype(dtype, np.number):
            dtypes[col] = "numeric"
        elif np.issubdtype(dtype, np.datetime64):
            dtypes[col] = "datetime"
        else:
            # Check for categorical (heuristic: < 50 unique values)
            if df[col].nunique() < 50:
                dtypes[col] = "categorical"
            else:
                dtypes[col] = "string"

    # 4. Numeric Summary
    numeric_summary = {}
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    if not numeric_cols.empty:
        desc = df[numeric_cols].describe().T
        # Add median manually as describe() doesn't include it by default in the same way we might want
        median = df[numeric_cols].median()
        
        for col in numeric_cols:
            numeric_summary[col] = {
                "mean": float(desc.loc[col, "mean"]),
                "median": float(median[col]),
                "std": float(desc.loc[col, "std"]),
                "min": float(desc.loc[col, "min"]),
                "max": float(desc.loc[col, "max"]),
            }

    # 5. Head
    df_head = df.head(5).copy()
    # Ensure datetime objects are converted to strings for JSON serialization
    for col in df_head.columns:
        if pd.api.types.is_datetime64_any_dtype(df_head[col]):
            df_head[col] = df_head[col].astype(str).replace({'NaT': None})
            
    # Replace NaN with None for valid JSON serialization
    head = df_head.replace({np.nan: None}).to_dict(orient="records")

    return {
        "rows": rows,
        "columns": cols,
        "column_names": column_names,
        "dtypes": dtypes,
        "missing_values": missing_values,
        "numeric_summary": numeric_summary,
        "head": head
    }

def _normalize(col: str) -> str:
    """Normalize a column name: lower case, strip spaces, remove special chars."""
    return str(col).lower().strip().replace(" ", "").replace("_", "").replace("-", "").replace("$", "").replace("%", "")

def detect_sales_columns(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Detect likely revenue, quantity, price, and date columns based on flexible name matching.
    """
    column_names = {col: _normalize(col) for col in df.columns}
    
    # Candidate lists (normalized)
    candidates = {
        "revenue_col": ["revenue", "totalrevenue", "totalsales", "salesamount", "amount", "salestotal", "sales", "grandtotal"],
        "quantity_col": ["quantity", "qty", "quantitysold", "units", "unitssold", "salesvolume"],
        "price_col": ["unitprice", "price", "sellingprice", "saleprice", "avgprice", "unitcost"],
        "date_col": ["date", "saledate", "orderdate", "transactiondate", "time", "timestamp"],
        "product_col": ["product", "productname", "item", "sku", "description", "productid"],
        "category_col": ["category", "cat", "department", "productcategory"]
    }
    
    detected = {key: None for key in candidates}
    
    for type_key, candidate_list in candidates.items():
        # Find first matching column where normalized_col starts with or equals candidate
        for candidate in candidate_list:
            match = next((col for col, norm in column_names.items() if norm == candidate or norm.startswith(candidate)), None)
            if match:
                detected[type_key] = match
                break
                
    return detected

def compute_business_metrics(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Compute business metrics and chart-ready data data robustly.
    """
    # 1. Detect Columns
    cols = detect_sales_columns(df)
    revenue_col_name = cols["revenue_col"]
    quantity_col_name = cols["quantity_col"]
    price_col_name = cols["price_col"]
    date_col_name = cols["date_col"]
    product_col_name = cols["product_col"]
    category_col_name = cols["category_col"]
    
    # 2. Compute Revenue Series
    df_metrics = df.copy()
    computed_revenue_col = "calculated_total_revenue__" # Standardized internal name
    
    metrics_available = False
    
    if revenue_col_name:
        df_metrics[computed_revenue_col] = pd.to_numeric(df_metrics[revenue_col_name], errors='coerce')
        metrics_available = True
    elif price_col_name and quantity_col_name:
        p = pd.to_numeric(df_metrics[price_col_name], errors='coerce')
        q = pd.to_numeric(df_metrics[quantity_col_name], errors='coerce')
        df_metrics[computed_revenue_col] = p * q
        metrics_available = True
    
    # Filter out invalid revenue rows if we have a revenue column
    if metrics_available:
        df_metrics = df_metrics.dropna(subset=[computed_revenue_col])
        if df_metrics.empty or df_metrics[computed_revenue_col].sum() == 0:
            metrics_available = False

    # Base return structure
    base_response = {
        "metrics_available": metrics_available,
        "total_revenue": 0.0,
        "num_orders": 0,
        "avg_order_value": 0.0,
        "revenue_by_date": [],
        "revenue_by_category": [],
        "top_products": [],
        "fast_movers": [],
        "slow_movers": [],
        "category_performance": {},
        "profit_concentration_products": {},
        "revenue_trends": {},
        "best_category": None,
        "best_product": None
    }

    if not metrics_available:
        return base_response

    # --- Calculations ---
    
    # Basic KPIs
    total_revenue = float(df_metrics[computed_revenue_col].sum())
    num_orders = len(df_metrics)
    avg_order_value = total_revenue / num_orders if num_orders > 0 else 0.0
    
    base_response["total_revenue"] = total_revenue
    base_response["num_orders"] = num_orders
    base_response["avg_order_value"] = avg_order_value

    # Parse Date
    df_dated = pd.DataFrame()
    if date_col_name:
        df_metrics[date_col_name] = pd.to_datetime(df_metrics[date_col_name], errors='coerce')
        df_dated = df_metrics.dropna(subset=[date_col_name]).copy()

    # Revenue by Date (Daily)
    if not df_dated.empty:
        daily_sales = df_dated.groupby(df_dated[date_col_name].dt.date)[computed_revenue_col].sum().reset_index()
        daily_sales.columns = ["date", "revenue"]
        daily_sales = daily_sales.sort_values("date")
        base_response["revenue_by_date"] = daily_sales.apply(
            lambda x: {"date": str(x["date"]), "revenue": float(x["revenue"])}, axis=1
        ).tolist()

    # Revenue by Category
    if category_col_name:
        cat_sales = df_metrics.groupby(category_col_name)[computed_revenue_col].sum().reset_index()
        cat_sales = cat_sales.sort_values(computed_revenue_col, ascending=False)
        base_response["revenue_by_category"] = cat_sales.apply(
            lambda x: {"category": str(x[category_col_name]), "revenue": float(x[computed_revenue_col])}, axis=1
        ).tolist()
        
        if not cat_sales.empty:
            base_response["best_category"] = str(cat_sales.iloc[0][category_col_name])

        # Category Performance Detailed
        category_performance = {
            "revenue_by_category": base_response["revenue_by_category"],
            "quantity_by_category": [],
            "profit_concentration_category": [],
            "best_category": base_response["best_category"],
            "worst_category": str(cat_sales.iloc[-1][category_col_name]) if not cat_sales.empty else None
        }
        
        # Quantity by Category
        if quantity_col_name:
             # Ensure numeric
             df_metrics[quantity_col_name] = pd.to_numeric(df_metrics[quantity_col_name], errors='coerce').fillna(0)
             qty_cat_sales = df_metrics.groupby(category_col_name)[quantity_col_name].sum().reset_index()
             qty_cat_sales = qty_cat_sales.sort_values(quantity_col_name, ascending=False)
             category_performance["quantity_by_category"] = qty_cat_sales.apply(
                lambda x: {"category": str(x[category_col_name]), "quantity": int(x[quantity_col_name])}, axis=1
             ).tolist()

        # Category Profit Concentration
        if not cat_sales.empty and total_revenue > 0:
             cat_sales_conc = cat_sales.copy()
             cat_sales_conc["cumulative_revenue"] = cat_sales_conc[computed_revenue_col].cumsum()
             cat_sales_conc["cumulative_pct"] = (cat_sales_conc["cumulative_revenue"] / total_revenue) * 100
             for i in range(min(3, len(cat_sales_conc))):
                category_performance["profit_concentration_category"].append({
                    "top_n": i + 1,
                    "contribution_pct": round(float(cat_sales_conc.iloc[i]["cumulative_pct"]), 1)
                })
        
        base_response["category_performance"] = category_performance


    # Top Products, Fast & Slow Movers
    if product_col_name:
        agg_dict = {computed_revenue_col: "sum"}
        if quantity_col_name:
            df_metrics[quantity_col_name] = pd.to_numeric(df_metrics[quantity_col_name], errors='coerce').fillna(0)
            agg_dict[quantity_col_name] = "sum"
        
        prod_stats = df_metrics.groupby(product_col_name).agg(agg_dict).reset_index()
        
        # Top Products
        top_revenue_df = prod_stats.sort_values(computed_revenue_col, ascending=False).head(5)
        for _, row in top_revenue_df.iterrows():
            item = {
                "product": str(row[product_col_name]),
                "revenue": float(row[computed_revenue_col])
            }
            item["quantity"] = int(row[quantity_col_name]) if quantity_col_name else 0
            base_response["top_products"].append(item)
            
        if not top_revenue_df.empty:
            base_response["best_product"] = str(top_revenue_df.iloc[0][product_col_name])

        # Fast Movers
        if quantity_col_name:
            fast_movers_df = prod_stats.sort_values(quantity_col_name, ascending=False).head(5)
            for _, row in fast_movers_df.iterrows():
                base_response["fast_movers"].append({
                    "product": str(row[product_col_name]),
                    "revenue": float(row[computed_revenue_col]),
                    "quantity": int(row[quantity_col_name])
                })
        else:
            base_response["fast_movers"] = base_response["top_products"] 

        # Slow Movers
        slow_movers = []
        if quantity_col_name and not prod_stats.empty:
            median_qty = prod_stats[quantity_col_name].median()
            median_rev = prod_stats[computed_revenue_col].median()
            
            slow_movers_df = prod_stats[
                (prod_stats[quantity_col_name] < (median_qty * 0.5)) | 
                (prod_stats[computed_revenue_col] < (median_rev * 0.5))
            ].sort_values(quantity_col_name, ascending=True).head(5)
            
            for _, row in slow_movers_df.iterrows():
                slow_movers.append({
                    "product": str(row[product_col_name]),
                    "revenue": float(row[computed_revenue_col]),
                    "quantity": int(row[quantity_col_name])
                })
        elif not quantity_col_name and not prod_stats.empty:
             median_rev = prod_stats[computed_revenue_col].median()
             slow_movers_df = prod_stats[
                prod_stats[computed_revenue_col] < (median_rev * 0.5)
            ].sort_values(computed_revenue_col, ascending=True).head(5)
             for _, row in slow_movers_df.iterrows():
                slow_movers.append({
                    "product": str(row[product_col_name]),
                    "revenue": float(row[computed_revenue_col]),
                    "quantity": 0
                })
        base_response["slow_movers"] = slow_movers
        
        # Product Profit Concentration (Pareto)
        profit_concentration_products = {
            "top_share_10_pct": 0.0,
            "top_share_20_pct": 0.0,
            "top_share_30_pct": 0.0,
            "top_n_products": [],
            "total_products": len(prod_stats)
        }
        
        if profit_concentration_products["total_products"] > 0:
            prod_rev = prod_stats.sort_values(computed_revenue_col, ascending=False)
            prod_rev["cumulative_revenue"] = prod_rev[computed_revenue_col].cumsum()
             
            def get_share_at_pct(pct):
                k = int(np.ceil(pct * profit_concentration_products["total_products"]))
                if k == 0: return 0.0
                k = min(k, profit_concentration_products["total_products"])
                top_k_rev = prod_rev.iloc[:k][computed_revenue_col].sum()
                return (top_k_rev / total_revenue) * 100

            profit_concentration_products["top_share_10_pct"] = round(float(get_share_at_pct(0.10)), 1)
            profit_concentration_products["top_share_20_pct"] = round(float(get_share_at_pct(0.20)), 1)
            profit_concentration_products["top_share_30_pct"] = round(float(get_share_at_pct(0.30)), 1)
            
            top_n = min(10, profit_concentration_products["total_products"])
            top_n_df = prod_rev.head(top_n)
            for rank, (idx, row) in enumerate(top_n_df.iterrows(), 1):
                share_pct = (row[computed_revenue_col] / total_revenue) * 100
                profit_concentration_products["top_n_products"].append({
                    "rank": rank,
                    "product": str(row[product_col_name]),
                    "revenue": float(row[computed_revenue_col]),
                    "share_pct": round(float(share_pct), 1)
                })
        
        base_response["profit_concentration_products"] = profit_concentration_products


    # Revenue Trends
    revenue_trends = {
        "daily": [],
        "weekly": [],
        "monthly": [],
        "trend_direction": {
            "weekly": "flat",
            "monthly": "flat"
        }
    }
    
    if not df_dated.empty:
        # Daily
        daily_df = df_dated.groupby(df_dated[date_col_name].dt.date)[computed_revenue_col].sum().reset_index()
        daily_df.columns = ["date", "revenue"]
        daily_df = daily_df.sort_values("date")
        revenue_trends["daily"] = daily_df.apply(
            lambda x: {"date": str(x["date"]), "revenue": float(x["revenue"])}, axis=1
        ).tolist()
        
        # Weekly
        df_dated["year_week"] = df_dated[date_col_name].dt.isocalendar().apply(
            lambda x: f"{x.year}-W{x.week:02d}", axis=1
        )
        weekly_df = df_dated.groupby("year_week")[computed_revenue_col].sum().reset_index()
        weekly_df.columns = ["year_week", "revenue"]
        weekly_df = weekly_df.sort_values("year_week")
        revenue_trends["weekly"] = weekly_df.apply(
            lambda x: {"year_week": str(x["year_week"]), "revenue": float(x["revenue"])}, axis=1
        ).tolist()

        # Monthly
        df_dated["year_month"] = df_dated[date_col_name].dt.to_period('M').astype(str)
        monthly_df = df_dated.groupby("year_month")[computed_revenue_col].sum().reset_index()
        monthly_df.columns = ["year_month", "revenue"]
        monthly_df = monthly_df.sort_values("year_month")
        revenue_trends["monthly"] = monthly_df.apply(
            lambda x: {"year_month": str(x["year_month"]), "revenue": float(x["revenue"])}, axis=1
        ).tolist()

        # Trend Direction
        def get_trend(series_data):
            if len(series_data) < 2: return "flat"
            recent_points = series_data[-3:] if len(series_data) >= 3 else series_data
            first_val = float(recent_points.iloc[0]["revenue"])
            last_val = float(recent_points.iloc[-1]["revenue"])
            
            if first_val == 0: return "up" if last_val > 0 else "flat"
            if last_val > first_val * 1.05: return "up"
            elif last_val < first_val * 0.95: return "down"
            else: return "flat"

        revenue_trends["trend_direction"]["weekly"] = get_trend(weekly_df)
        revenue_trends["trend_direction"]["monthly"] = get_trend(monthly_df)

    base_response["revenue_trends"] = revenue_trends

    return base_response
