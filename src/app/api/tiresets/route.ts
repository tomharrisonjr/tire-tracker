import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const carId = searchParams.get("carId") ?? undefined;
  const where = carId ? { carId } : {};
  const sets = await prisma.tireSet.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(sets);
}

export async function POST(req: Request) {
  const data = await req.json();
  const { carId, type, name, size, purchaseDate } = data ?? {};
  if (!carId || !type || !name || !size) {
    return NextResponse.json({ error: "carId, type, name, size required" }, { status: 400 });
  }
  const set = await prisma.tireSet.create({
    data: {
      carId,
      type,
      name,
      size,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
    },
  });
  return NextResponse.json(set, { status: 201 });
}


