import ProductList from "@/components/home/ProductList";

// Next.js fetches this data directly on its server layer
async function getEcosystemProducts() {
  try {
    const res = await fetch('http://localhost:5000/api/products', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch store inventory');
    return res.json();
  } catch (error) {
    console.error("🚨 Next.js UI could not connect to Express API:", error);
    return [];
  }
}

export default async function HomePage() {
  const products = await getEcosystemProducts();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      
      {/* Premium Template Hero Banner Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-5xl font-black tracking-tight text-white sm:text-6xl">
          Gadget<span className="text-sky-400">Planet</span>
        </h1>
        <p className="mt-4 text-xl text-slate-400">Next-gen electronic gadgets at your fingertips.</p>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24">
        {/* Pass our live database/supplier items down into the template's grid layout */}
        <ProductList products={products} />
      </main>
      
    </div>
  );
}