import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/products/:id
export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const product = await prisma.product.findUnique({
        where: { id: params.id },
    });

    if (!product) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(product);
}

// PUT /api/products/:id (admin only)
export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, image, category } = body;

    const updated = await prisma.product.update({
        where: { id: params.id },
        data: { name, description, price, image, category },
    });

    return NextResponse.json(updated);
}

// DELETE /api/products/:id (admin only)
export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.product.delete({
        where: { id: params.id },
    });

    return NextResponse.json({ success: true });
}
