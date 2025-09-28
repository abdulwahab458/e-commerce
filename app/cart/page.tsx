"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function CartPage() {
    const [cart, setCart] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCart() {
            const res = await fetch("/api/cart");
            if (res.ok) {
                const data = await res.json();
                setCart(data);
            }
            setLoading(false);
        }
        fetchCart();
    }, []);

    async function updateQuantity(itemId: string, quantity: number) {
        const res = await fetch(`/api/cart/${itemId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity }),
        });
        if (res.ok) {
            const updated = await res.json();
            setCart(cart.map((item) => (item.id === updated.id ? updated : item)));
        }
    }

    async function removeItem(itemId: string) {
        const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
        if (res.ok) {
            setCart(cart.filter((item) => item.id !== itemId));
        }
    }

    const total = cart.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
    );

    if (loading) return <p>Loading cart...</p>;

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

            {cart.length === 0 ? (
                <p>Your cart is empty</p>
            ) : (
                <>
                    <ul className="space-y-4">
                        {cart.map((item) => (
                            <li
                                key={item.id}
                                className="flex justify-between items-center border-b pb-2"
                            >
                                <div>
                                    <p className="font-semibold">{item.product.name}</p>
                                    <p className="text-gray-500">
                                        ${item.product.price} × {item.quantity}
                                    </p>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <button
                                        onClick={() =>
                                            updateQuantity(item.id, Math.max(1, item.quantity - 1))
                                        }
                                        className="px-2 py-1 border rounded"
                                    >
                                        -
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        className="px-2 py-1 border rounded"
                                    >
                                        +
                                    </button>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="text-red-500"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 flex justify-between items-center">
                        <p className="text-lg font-bold">Total: ${total.toFixed(2)}</p>

                        <Link href="/checkout">
                            <button className="bg-green-600 text-white px-4 py-2 rounded">
                                Checkout
                            </button>
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}
