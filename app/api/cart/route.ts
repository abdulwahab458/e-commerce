import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/cart → get current user's cart
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cartItems = await prisma.cartItem.findMany({
        where: { userId: session.user.id },
        include: { product: true },
    });

    return NextResponse.json(cartItems);
}

// POST /api/cart → add item to cart
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId, quantity } = await req.json();

    // check if already in cart
    const existing = await prisma.cartItem.findFirst({
        where: { userId: session.user.id, productId },
    });

    if (existing) {
        const updated = await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + quantity },
            include: { product: true },
        });
        return NextResponse.json(updated);
    }

    const newItem = await prisma.cartItem.create({
        data: {
            userId: session.user.id,
            productId,
            quantity,
        },
        include: { product: true },
    });

    return NextResponse.json(newItem);
}

// DELETE /api/cart → clear cart
export async function DELETE() {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.cartItem.deleteMany({
        where: { userId: session.user.id },
    });

    return NextResponse.json({ success: true });
}
