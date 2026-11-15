import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductForm from "../../(component)/ProductForm";
import { getProductForAdmin } from "@/app/lib/products";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit product · Admin",
  robots: { index: false, follow: false },
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await getProductForAdmin(productId);
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
      <ProductForm product={product} />
    </main>
  );
}
