"use client";

import Link from "next/link";
import { useState } from "react";

interface Product {
  id: string | number;
  supplier_id: string | number;
  name: string;
  price: string | number;
  image_url?: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // 1. Initialize our quantity state
  const [quantity, setQuantity] = useState(1);

  // 2. Handlers to safely adjust the number
  const increaseQty = () => setQuantity(prev => prev + 1);
  const decreaseQty = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  return (
    <div className="group relative flex flex-col h-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900 transition-all duration-200 hover:border-slate-700 shadow-xl">
      
      {/* Dynamic Image Rendering Area */}
      <div className="h-48 flex-shrink-0 bg-slate-950 border-b border-slate-800 overflow-hidden relative">
        {product.image_url ? (
           <img 
             src={product.image_url} 
             alt={product.name}
             className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
           />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-50 group-hover:opacity-75 transition-opacity duration-200">
             <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-700 group-hover:text-sky-500 transition-colors duration-200"><rect width="16" height="16" x="4" y="4" rx="2"></rect><rect width="6" height="6" x="9" y="9" rx="1"></rect><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"></path></svg>
          </div>
        )}
      </div>

      {/* Card Content Metadata Frame */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-bold tracking-tight text-white group-hover:text-sky-400 transition-colors duration-200">
            {product.name}
          </h3>
          <p className="text-xl font-black text-emerald-400 tracking-tight">
            ${product.price} 
          </p>
        </div>

        <p className="mt-2 text-sm text-slate-400 line-clamp-2 leading-relaxed">
          Sourced and dispatched on demand directly from high-volume automated warehouse wholesale nodes.
        </p>

        {/* 3. NEW: Quantity Selector & Dynamic Buy Button */}
        <div className="mt-auto pt-6 flex gap-3">
          
          {/* The +/- Counter UI */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg px-2 w-28">
            <button onClick={decreaseQty} className="text-slate-400 hover:text-white px-3 py-2 text-lg font-bold transition-colors">−</button>
            <span className="text-white font-bold">{quantity}</span>
            <button onClick={increaseQty} className="text-slate-400 hover:text-white px-3 py-2 text-lg font-bold transition-colors">+</button>
          </div>
          
          {/* The button now dynamically attaches the quantity to the checkout URL */}
          <Link 
            href={`/checkout/${product.id}?qty=${quantity}`}
            className="flex-1 inline-flex items-center justify-center rounded-lg bg-sky-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-sm transition-all duration-200 hover:bg-sky-400 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          >
            Buy Now
          </Link>
          
        </div>
      </div>
    </div>
  );
}