from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase = create_client(
    "https://hgpkyrrdvjwtrzwclfpw.supabase.co",
    os.getenv("SUPABASE_SERVICE_KEY")
)

def fetch_all(table, columns, page_size=1000):
    """Supabase returns at most 1000 rows per request, so read every page."""
    rows, start = [], 0
    while True:
        batch = (
            supabase.table(table)
            .select(columns)
            .range(start, start + page_size - 1)
            .execute()
            .data
        )
        rows.extend(batch)
        if len(batch) < page_size:
            return rows
        start += page_size

@app.get("/")
def root():
    return {"status": "ok", "message": "E-commerce Analytics API"}

@app.get("/kpis")
def get_kpis():
    orders = fetch_all("orders", "total_amount")
    customers = fetch_all("customers", "customer_id")
    
    total_revenue = sum(o["total_amount"] for o in orders)
    total_orders = len(orders)
    total_customers = len(customers)
    avg_order_value = total_revenue / total_orders if total_orders > 0 else 0

    return {
        "total_revenue": round(total_revenue, 2),
        "total_orders": total_orders,
        "total_customers": total_customers,
        "avg_order_value": round(avg_order_value, 2)
    }

@app.get("/revenue-over-time")
def get_revenue_over_time():
    orders = fetch_all("orders", "order_date, total_amount")
    
    from collections import defaultdict
    monthly = defaultdict(float)
    for order in orders:
        month = order["order_date"][:7]
        monthly[month] += order["total_amount"]
    
    result = [{"month": k, "revenue": round(v, 2)} for k, v in sorted(monthly.items())]
    return result

@app.get("/top-products")
def get_top_products():
    items = fetch_all("order_items", "description, quantity, total_price")
    
    from collections import defaultdict
    products = defaultdict(lambda: {"units_sold": 0, "revenue": 0})
    for item in items:
        desc = item["description"]
        products[desc]["units_sold"] += item["quantity"]
        products[desc]["revenue"] += item["total_price"]
    
    result = [
        {"description": k, "units_sold": v["units_sold"], "revenue": round(v["revenue"], 2)}
        for k, v in products.items()
    ]
    result.sort(key=lambda x: x["revenue"], reverse=True)
    return result[:10]

@app.get("/categories")
def get_categories():
    items = fetch_all("order_items", "description, total_price")
    
    from collections import defaultdict
    categories = defaultdict(float)
    for item in items:
        words = item["description"].split()
        category = words[0] if words else "OTHER"
        categories[category] += item["total_price"]
    
    result = [{"category": k, "revenue": round(v, 2)} for k, v in categories.items()]
    result.sort(key=lambda x: x["revenue"], reverse=True)
    return result[:8]