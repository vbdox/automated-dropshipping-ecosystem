"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

interface Product {
  id: string | number;
  supplier_id: string | number;
  name: string;
  price: string | number;
}

export default function CheckoutPage() {
  const { productId } = useParams();
  const router = useRouter();
  
  const searchParams = useSearchParams();
  const qtyParam = searchParams.get("qty");
  const quantity = qtyParam ? parseInt(qtyParam, 10) : 1; 
  
  const [product, setProduct] = useState<Product | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Backend returned a non-200 response status.");
        return res.json();
      })
      .then((data: Product[]) => {
        const found = data.find((p) => p.id == productId);
        if (found) {
          setProduct(found);
        } else {
          setApiError(`Product ID "${productId}" was not found in the live backend inventory loop.`);
        }
      })
      .catch((err) => {
        console.error("Error loading item details:", err);
        setApiError("Failed to communicate with Express API on Port 5000. Verify that the backend is active and CORS is installed.");
      });
  }, [productId]);

  const handleOrderSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    setLoading(true);
    setStatus("idle");

    try {
      const response = await fetch("http://localhost:5000/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          supplier_id: product.supplier_id,
          customer_name: customerName,
          shipping_address: shippingAddress,
          quantity: quantity,
        }),
      });

      if (response.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Order routing broken:", error);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  if (apiError) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-rose-800/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="text-rose-400 text-4xl">⚠️</div>
          <h2 className="text-xl font-bold text-white">Procurement Blocked</h2>
          <p className="text-sm text-slate-400 leading-relaxed">{apiError}</p>
          <button onClick={() => router.push("/")} className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 rounded-lg transition-colors text-sm">
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="p-8 text-center text-slate-400 bg-slate-950 min-h-screen flex items-center justify-center tracking-wide animate-pulse">Loading procurement matrices...</div>;
  }

  const totalPrice = (parseFloat(product.price.toString()) * quantity).toFixed(2);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        
        {/* Left Column */}
        <div className="border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-8 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold tracking-widest text-sky-400 uppercase">Procurement Matrix</span>
            {/* UPDATED: Cleaned up the title header */}
            <h1 className="text-3xl font-black text-white mt-2 mb-4">{product.name}</h1>
          </div>
          
          {/* UPDATED: Receipt-style order summary block */}
          <div className="mt-8 bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col gap-4 shadow-inner">
            
            {/* Item Base Price */}
            <div className="flex justify-between items-start text-sm">
              <span className="text-slate-300 pr-4">{product.name}</span>
              <span className="text-white font-medium whitespace-nowrap">${product.price}</span>
            </div>

            {/* Quantity */}
            <div className="flex justify-between items-center text-sm border-b border-slate-800/60 pb-4">
              <span className="text-slate-400">Quantity</span>
              <span className="text-white font-medium">{quantity}</span>
            </div>

            {/* Final Total */}
            <div className="flex justify-between items-end pt-2">
              <span className="text-sm text-slate-400 font-bold">Total Price (Inc. Markup)</span>
              <span className="text-3xl font-black text-emerald-400">${totalPrice}</span>
            </div>
            
          </div>
        </div>

        {/* Right Column */}
        <div className="md:pl-4 flex flex-col justify-center">
          {status === "success" ? (
            <div className="text-center py-12 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 text-xl font-bold">
                ✓
              </div>
              <h2 className="text-2xl font-bold text-white">Order Confirmed!</h2>
              <button 
                onClick={() => router.push("/")} 
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-lg mt-4 transition-colors"
              >
                Return to Storefront
              </button>
            </div>
          ) : (
            <form onSubmit={handleOrderSubmission} className="space-y-5">
              
              <h3 className="text-lg font-bold text-white mb-2">Delivery Destination</h3>
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Recipient Full Name</label>
                <input 
                  type="text" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-11 rounded-lg border border-slate-800 bg-slate-950 px-4 text-sm text-slate-100 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500" 
                  placeholder="John Doe" 
                  required 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Delivery Address</label>
                <textarea 
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 resize-y" 
                  placeholder={"123 Logistic Way\nWarehouse District"} 
                  required 
                />
              </div>

              {status === "error" && (
                <div className="p-3 bg-rose-950/50 border border-rose-800 text-rose-400 text-xs rounded-lg">
                  🚨 Pipeline communication fault. Verify all terminal ports are active.
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-lg bg-sky-500 h-12 text-sm font-bold text-slate-950 shadow transition-colors hover:bg-sky-400 disabled:opacity-50"
              >
                {loading ? "Processing your order..." : "Buy Now"}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}