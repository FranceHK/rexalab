import { verifySession } from "@/lib/dal";
import { Card } from "@/components/bos/card";
import { Badge } from "@/components/bos/badge";
import { products } from "@/data/products";

export default async function ProductsPage() {
  await verifySession();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Products
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          FutureStack&apos;s own product line.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.name} className="flex flex-col gap-3 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]">
              <product.icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium text-[var(--bos-text)]">
                {product.name}
              </h3>
              <Badge variant="neutral" className="mt-1">
                {product.category}
              </Badge>
            </div>
            <p className="text-sm text-[var(--bos-text-2)]">
              {product.description}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
