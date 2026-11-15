import type { Metadata } from "next";
import ProductForm from "../../(component)/ProductForm";

export const metadata: Metadata = {
  title: "New product · Admin",
  robots: { index: false, follow: false },
};

export default function NewProductPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
      <ProductForm />
    </main>
  );
}
