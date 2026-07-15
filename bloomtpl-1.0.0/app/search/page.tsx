import ProductList from "@/components/home/ProductList";

// Next.js Server Component
export default async function SearchResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  // Await the search parameters (Next.js 15+ requirement)
  const params = await searchParams;
  const query = params.q || "";

  // Fetch the filtered items from your Port 5000 API
  let products = [];
  try {
    const res = await fetch(`http://localhost:5000/api/products/search?q=${encodeURIComponent(query)}`, { 
      cache: 'no-store' 
    });
    
    if (res.ok) {
      products = await res.json();
    }
  } catch (error) {
    console.error("🚨 Next.js UI could not connect to search API:", error);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Search Header */}
        <div className="mb-12 border-b border-slate-800 pb-8">
          <h1 className="text-3xl font-black text-white">
            Search Results
          </h1>
          <p className="mt-2 text-slate-400">
            {products.length} procurement options found for <span className="text-sky-400 font-bold">"{query}"</span>
          </p>
        </div>

        {/* Reuse your existing grid component! */}
        <ProductList products={products} />
        
      </div>
    </div>
  );
}