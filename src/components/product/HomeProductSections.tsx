"use client";

import { useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import QuickViewModal from "@/components/product/QuickViewModal";
import type { HomeProduct, HomeSection } from "@/services/home-section.service";

export default function HomeProductSections({ sections }: { sections: HomeSection[] }) {
  const [selectedProduct, setSelectedProduct] = useState<HomeProduct | null>(null);

  return (
    <>
      {sections.map((section) => (
        <section key={section.id} className="bg-white px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1600px]">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {section.title}
              </h2>
              <Link
                href="/products"
                className="text-sm font-semibold text-pink-500 transition-colors hover:text-pink-600"
              >
                View All &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
              {section.products.map((product) => (
                <ProductCard
                  key={`${section.id}-${product.id}-${product.slug}`}
                  title={product.name}
                  price={product.price.startsWith("$") ? product.price : `$${product.price}`}
                  tag={product.tag}
                  image={product.image}
                  slug={product.slug}
                  onAddToBag={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        </section>
      ))}

      <QuickViewModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
