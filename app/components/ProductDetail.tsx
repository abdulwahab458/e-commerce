// components/ProductDetail.tsx
"use client";

import { useEffect, useState } from "react";

export default function ProductDetail({ productId }: { productId: string }) {
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProduct() {
            const res = await fetch(`/api/products/${productId}`);
            if (res.ok) {
                const data = await res.json();
                setProduct(data);
            }
            setLoading(false);
        }
        fetchProduct();
    }, [productId]);

    async function addToCart(productId: string) {
        await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId, quantity: 1 }),
        });
        alert("Added to cart!");
    }

    async function addToWishlist(productId: string) {
        const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
        });

        if (res.ok) {
            alert("Added to wishlist!");
        } else {
            alert("Failed to add to wishlist");
        }
    }
    if (loading) return <p>Loading...</p>;
    if (!product) return <p>Product not found</p>;

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="text-gray-600 mt-2">${product.price}</p>
            <p className="mt-4">{product.description}</p>

            <button
                onClick={() => addToCart(product.id)}
                className="mt-6 bg-green-600 text-white px-4 py-2 rounded "
            >
                Add to Cart
            </button>
            <button
                onClick={() => addToWishlist(product.id)}
                className="bg-pink-500 text-white px-4 py-2 rounded mx-5"
            >
                Add to Wishlist
            </button>
        </div>
    );
}
