import { NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-08-27.basil",
});

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items } = await req.json();

    // Fetch product details from DB
    const products = await prisma.product.findMany({
        where: {
            id: { in: items.map((i: any) => i.productId) },
        },
    });

    // Build line items for Stripe
    const lineItems = items.map((item: any) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) throw new Error(`Product ${item.productId} not found`);

        return {
            price_data: {
                currency: "usd",
                product_data: {
                    name: product.name,
                    description: product.description || undefined,
                    images: [product.image],
                },
                unit_amount: Math.round(product.price * 100), // Stripe expects cents
            },
            quantity: item.quantity,
        };
    });

    // Create checkout session
    // Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: lineItems,
    success_url: `${process.env.NEXTAUTH_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXTAUTH_URL}/cart`,
    metadata: {
        userId: session.user.id,
    },
});



    return NextResponse.json({ url: checkoutSession.url });
}
