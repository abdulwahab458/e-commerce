import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

// GET /api/products?search=&category=&priceMin=&priceMax=&page=
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || undefined;
    const priceMin = searchParams.get("priceMin")
        ? parseFloat(searchParams.get("priceMin")!)
        : undefined;
    const priceMax = searchParams.get("priceMax")
        ? parseFloat(searchParams.get("priceMax")!)
        : undefined;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;
    const skip = (page - 1) * limit;

    const where: any = {
        AND: [
            search ? { name: { contains: search, mode: "insensitive" } } : {},
            category ? { category } : {},
            priceMin !== undefined ? { price: { gte: priceMin } } : {},
            priceMax !== undefined ? { price: { lte: priceMax } } : {},
        ],
    };

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma.product.count({ where }),
    ]);

    return NextResponse.json({
        products,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    });
}

// POST /api/products (admin only)
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    
    console.log("Session:",session)
    if (!session || session.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, image, category } = body;

    

    const product = await prisma.product.create({
        data: { name, description, price, image, category },
    });

    return NextResponse.json(product);
}
