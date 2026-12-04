import { Suspense } from "react";
import Navbar from "./(component)/Navbar";
import Footer from "./(component)/Footer";
import CartDrawer from "./(component)/CartDrawer";
import { CartProvider } from "./context/CartContext";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="flex min-h-full flex-col">
        <Suspense fallback={<div className="h-20 w-full border-b border-line" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
