"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SuccessPage() {
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get("session_id");
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let attempts = 0;
    const maxAttempts = 10;

    const fetchOrder = async () => {
      const res = await fetch(`/api/orders?sessionId=${sessionId}`);
      console.log("Your order is : ",res)
      if (res.ok) {
        const orders = await res.json();
        if (orders.length > 0) {
          setOrder(orders[0]);
          setLoading(false);
          return;
        }
      }
      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(fetchOrder, 1000); // retry after 1 second
      } else {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  if (loading) return <p>Loading your order...</p>;
  if (!order) return <p>No recent order found.</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 text-center">
      <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</h1>
      <p className="mb-4">Thank you for your order. Your order ID is:</p>
      <p className="font-mono mb-6">{order.id}</p>

      <h2 className="text-xl font-semibold mb-2">Order Summary:</h2>
      <ul className="mb-6">
        {order.items.map((item: any) => (
          <li key={item.id}>
            {item.product.name} x {item.quantity} - ${(item.price * item.quantity).toFixed(2)}
          </li>
        ))}
      </ul>

      <p className="text-lg font-bold mb-4">Total: ${order.total.toFixed(2)}</p>

      <Link href="/products">
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Continue Shopping</button>
      </Link>
    </div>
  );
}
