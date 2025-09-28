import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/orders → fetch all orders for logged-in user
export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");

    const orders = await prisma.order.findMany({
        where: sessionId
            ? { stripeSessionId: sessionId } // filter by Stripe session if provided
            : { userId: session.user.id },   // otherwise fetch all user orders
        include: {
            items: { include: { product: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
}


export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
        return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    // Fetch product details from DB to calculate total
    const productIds = items.map((item: any) => item.productId);
    const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
    });

    if (products.length !== items.length) {
        return NextResponse.json({ error: "Some products not found" }, { status: 404 });
    }

    // Calculate total
    let total = 0;
    const orderItemsData = items.map((item: any) => {
        const product = products.find((p) => p.id === item.productId)!;
        const quantity = item.quantity || 1;
        total += product.price * quantity;

        return {
            productId: product.id,
            quantity,
            price: product.price,
        };
    });

    // Create order with order items
    const order = await prisma.order.create({
        data: {
            userId: session.user.id,
            total,
            status: "PENDING",
            items: {
                create: orderItemsData,
            },
        },
        include: { items: true },
    });

    return NextResponse.json(order);
}