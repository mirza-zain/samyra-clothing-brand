import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { getAllProductsForAdmin } from "@/app/lib/products";
import { categoryLabel, formatPrice } from "@/app/lib/format";

export const instant = false;

export const metadata: Metadata = {
  title: "Products · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminProductsPage() {
  await connection();
  const products = await getAllProductsForAdmin();
  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Catalogue</p>
          <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
            Products
          </h1>
          <p className="mt-3 text-sm text-clay">
            {products.length} {products.length === 1 ? "product" : "products"} ·{" "}
            {activeCount} active in store
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 self-start bg-burgundy px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep"
        >
          <Plus size={14} strokeWidth={1.5} />
          Add product
        </Link>
      </header>

      {products.length === 0 ? (
        <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
          <p className="font-sans font-medium text-2xl text-ink">No products yet</p>
          <p className="mt-2 text-sm text-clay">
            Add your first product to start selling.
          </p>
          <Link
            href="/admin/products/new"
            className="mt-6 inline-flex bg-burgundy px-6 py-3 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep"
          >
            Add product
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[9px] uppercase tracking-[0.16em] text-clay">
                <th className="py-3 pr-4 font-normal">Product</th>
                <th className="py-3 pr-4 font-normal">Category</th>
                <th className="py-3 pr-4 font-normal">Price</th>
                <th className="py-3 pr-4 font-normal">Stock</th>
                <th className="py-3 pr-4 font-normal">Status</th>
                <th className="py-3 text-right font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-blush">
                        {product.image && (
                          <Image
                            src={product.image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="block truncate font-sans font-medium text-lg leading-tight text-ink transition-colors hover:text-burgundy"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-clay">
                          #{product.id}
                          {product.isNew ? " · New" : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-clay">{categoryLabel(product.category)}</td>
                  <td className="py-3 pr-4 text-ink">{formatPrice(product.price)}</td>
                  <td className="py-3 pr-4 tabular-nums text-ink">
                    <span className={product.totalStock <= 0 ? "text-burgundy" : ""}>
                      {product.totalStock}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block px-2 py-1 text-[9px] uppercase tracking-[0.14em] ${
                        product.isActive
                          ? "bg-burgundy/10 text-burgundy"
                          : "bg-ink/10 text-clay"
                      }`}
                    >
                      {product.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-[10px] uppercase tracking-[0.16em] text-clay underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
