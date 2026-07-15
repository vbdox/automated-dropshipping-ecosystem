import { CartProvider } from "@/context/CartContext";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// 1. IMPORT YOUR NEW SEARCH BAR HERE
import SearchBar from "@/components/layout/SearchBar"; 

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GadgetPlanet | Automated Dropshipping",
  description: "Next-gen setups managed entirely by background robotics. Shop premium tech and gadgets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-950 text-slate-100 antialiased flex flex-col min-h-screen`}>
        <CartProvider>
          
          <header className="border-b border-slate-800 bg-[#0f172a] backdrop-blur-md sticky top-0 z-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              
              {/* LEFT: Store Logo/Name - Takes up equal space to push search to center */}
              <div className="flex-1 flex justify-start">
                <Link href="/" className="text-4xl font-black tracking-tight text-white flex-shrink-0 hover:opacity-80 transition-opacity">
                  G<span className="text-sky-400">P</span>
                </Link>
              </div>
              
              {/* CENTER: The Search Bar */}
              <div className="flex-shrink-0 w-full max-w-md lg:max-w-lg">
                <SearchBar />
              </div>
              
              {/* RIGHT: Empty div to perfectly balance the flexbox and lock the search in the middle */}
              <div className="flex-1"></div>

            </div>
          </header>

          <main className="flex-grow">
            {children}
          </main>

          <footer className="border-t border-slate-800 bg-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-slate-500">
              <p>© 2026 GadgetPlanet Automated Dropshipping.</p>
              <p>Made with ❤️ from Fez, Morocco. All rights reserved.</p>
              <p className="mt-2 text-xs">
                System Status: <span className="text-emerald-500 font-bold">● Routing Engine Online</span>
              </p>
            </div>
          </footer>

        </CartProvider>
      </body>
    </html>
  );
}