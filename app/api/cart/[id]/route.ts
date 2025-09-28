import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// helper to validate Mongo ObjectId
function isValidObjectId(id: string) {
  return /^[a-f\d]{24}$/i.test(id);
}

// PUT /api/cart/:id → update quantity
export async function PUT(
  req: Request,
  { params }: { params: { id: string } } // <-- change to id
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quantity } = await req.json();

  if (!isValidObjectId(params.id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const updated = await prisma.cartItem.update({
    where: { id: params.id }, // <-- use params.id
    data: { quantity },
    include: { product: true },
  });

  return NextResponse.json(updated);
}

// DELETE /api/cart/:id → remove item
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } } // <-- change to id
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isValidObjectId(params.id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  await prisma.cartItem.delete({
    where: { id: params.id }, // <-- use params.id
  });

  return NextResponse.json({ success: true });
}
