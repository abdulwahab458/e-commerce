"use client";

import { useEffect, useState } from "react";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlist() {
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const data = await res.json();
        setWishlist(data);
      }
      setLoading(false);
    }
    fetchWishlist();
  }, []);

  async function removeFromWishlist(itemId: string) {
    const res = await fetch(`/api/wishlist/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      setWishlist(wishlist.filter((item) => item.id !== itemId));
    }
  }

  async function moveToCart(item: any) {
    // Add to cart
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: item.product.id, quantity: 1 }),
    });
    // Remove from wishlist
    await removeFromWishlist(item.id);
    alert("Moved to cart!");
  }

  if (loading) return <p>Loading wishlist...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Your Wishlist</h1>

      {wishlist.length === 0 ? (
        <p>Your wishlist is empty</p>
      ) : (
        <ul className="space-y-4">
          {wishlist.map((item) => (
            <li
              key={item.id}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <p className="font-semibold">{item.product.name}</p>
                <p className="text-gray-500">${item.product.price}</p>
              </div>
              <div className="flex gap-2 items-center">
                <button
                  onClick={() => moveToCart(item)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Move to Cart
                </button>
                <button
                  onClick={() => removeFromWishlist(item.id)}
                  className="text-red-500"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
