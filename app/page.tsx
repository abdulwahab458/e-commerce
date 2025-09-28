import Link from "next/link";

async function getProducts() {
  const res = await fetch("http://localhost:3000/api/products", { cache: "no-store" });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const data = await res.json();
  console.log("Products API response:", data); 

  return data;
}

export default async function HomePage() {
  const data = await getProducts();
  const products = data.products; 

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product: any) => (
        <div
          key={product.id}
          className="border rounded-lg shadow hover:shadow-lg transition p-4"
        >
          <Link href={`/products/${product.id}`}>
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-48 object-cover rounded"
            />
            <h2 className="mt-2 font-semibold">{product.name}</h2>
            <p className="text-gray-500">${product.price}</p>
          </Link>
        </div>
      ))}
    </div>
  );
}
