import ProductCard from "./ProductCard";

interface Product {
  id?: string | number;
  product_id?: string | number;
  supplier_item_id?: string | number;
  supplier_id?: string | number;
  name: string;
  price: string | number;
}

interface ProductListProps {
  products: Product[];
}

export default function ProductList({ products }: ProductListProps) {
  // Fallback protection if the API connection drops or returns an empty payload
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
        <p className="text-slate-400 font-medium">No live inventory detected in the database routing engine.</p>
        <p className="text-xs text-slate-600 mt-1">Verify that your Port 5000 Express API server is active and connected.</p>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Live Procurement Catalog ({products.length} Items Syncing)
        </h2>
        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
      </div>
      
      {/* Responsive Grid Frame */}
      <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
        {products.map((product) => {
          // Generate a guaranteed stable unique key using whatever ID schema is active
          const stableKey = product.id || product.product_id || product.supplier_item_id || Math.random();
          return (
            <ProductCard key={stableKey} product={product} />
          );
        })}
      </div>
    </div>
  );
}