import { Suspense } from "react";
import Navbar from "./(component)/Navbar";
import Footer from "./(component)/Footer";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <Suspense fallback={<div className="h-20 w-full border-b border-line" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
