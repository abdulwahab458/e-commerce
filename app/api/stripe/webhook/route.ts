import { NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-08-27.basil",
});

export async function POST(req: Request) {
    // Read the raw request body required for Stripe signature verification
    const payload = await req.text();
    const sig = req.headers.get("stripe-signature")!;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            payload,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err: any) {
        console.error("Webhook signature verification failed.", err.message);
        return NextResponse.json({ error: "Webhook Error" }, { status: 400 });
    }

    switch (event.type) {
        case "checkout.session.completed":
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.userId;

            if (userId) {
                // Fetch the user's cart items
                const cartItems = await prisma.cartItem.findMany({
                    where: { userId },
                    include: { product: true },
                });

                if (cartItems.length === 0) {
                    console.log("Cart is empty, skipping order creation.");
                    break;
                }

                // Create the order and associated order items
                const order = await prisma.order.create({
                    data: {
                        userId,
                        total: Number(session.amount_total) / 100,
                        stripeSessionId: session.id,
                        status: "PAID",
                        items: {
                            create: cartItems.map((item) => ({
                                productId: item.productId,
                                quantity: item.quantity,
                                price: item.product.price, // required field
                            })),
                        },
                    },
                    include: { items: true },
                });
                // Clear the user's cart
                await prisma.cartItem.deleteMany({ where: { userId } });

                console.log("Order created:", order.id);
            }
            break;

        case "payment_intent.payment_failed":
            console.log("Payment failed", event.data.object);
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    return NextResponse.json({ received: true });
}
