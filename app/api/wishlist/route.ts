import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/wishlist → get current user's wishlist
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const wishlistItems = await prisma.wishlist.findMany({
        where: { userId: session.user.id },
        include: { product: true },
    });

    return NextResponse.json(wishlistItems);
}

// POST /api/wishlist → add product to wishlist
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await req.json();

    // Check if already in wishlist
    const existing = await prisma.wishlist.findFirst({
        where: { userId: session.user.id, productId },
    });
    if (existing) return NextResponse.json(existing);

    const newItem = await prisma.wishlist.create({
        data: { userId: session.user.id, productId },
        include: { product: true },
    });

    return NextResponse.json(newItem);
}
