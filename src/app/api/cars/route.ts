import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cars = await prisma.car.findMany({
    include: {
      currentTireSet: true,
      tireSets: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(cars);
}

export async function POST(req: Request) {
  const data = await req.json();
  const { name, make, model, year, vin } = data ?? {};
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const car = await prisma.car.create({
    data: { name, make, model, year, vin },
  });
  return NextResponse.json(car, { status: 201 });
}


