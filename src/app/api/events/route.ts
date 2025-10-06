import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const events = await prisma.tireEvent.findMany({
    include: { car: true, tireSet: true },
    orderBy: { date: "desc" },
    take: 100,
  });
  return NextResponse.json(events);
}

export async function POST(req: Request) {
  const data = await req.json();
  const { carId, date, odometer, type, tireSetId, details, notes } = data ?? {};
  if (!carId || !date || typeof odometer !== "number" || !type) {
    return NextResponse.json({ error: "carId, date, odometer, type required" }, { status: 400 });
  }

  // If SEASON_SWAP: we expect a "fromSetId" and "toSetId" in details
  if (type === "SEASON_SWAP") {
    const fromSetId: string | undefined = details?.fromSetId;
    const toSetId: string | undefined = details?.toSetId;
    if (!fromSetId || !toSetId) {
      return NextResponse.json({ error: "details.fromSetId and details.toSetId required" }, { status: 400 });
    }
    const created = await prisma.$transaction(async (tx) => {
      await tx.tireEvent.create({
        data: { carId, date: new Date(date), odometer, type: "UNINSTALL", tireSetId: fromSetId, details, notes },
      });
      const install = await tx.tireEvent.create({
        data: { carId, date: new Date(date), odometer, type: "INSTALL", tireSetId: toSetId, details, notes },
      });
      await tx.car.update({ where: { id: carId }, data: { currentTireSetId: toSetId } });
      await tx.tireSet.updateMany({ where: { id: { in: [fromSetId] } }, data: { isActive: false } });
      await tx.tireSet.updateMany({ where: { id: { in: [toSetId] } }, data: { isActive: true } });
      return install;
    });
    return NextResponse.json(created, { status: 201 });
  }

  if (type === "INSTALL") {
    if (!tireSetId) return NextResponse.json({ error: "tireSetId required" }, { status: 400 });
    const result = await prisma.$transaction(async (tx) => {
      const ev = await tx.tireEvent.create({
        data: { carId, date: new Date(date), odometer, type, tireSetId, details, notes },
      });
      await tx.car.update({ where: { id: carId }, data: { currentTireSetId: tireSetId } });
      await tx.tireSet.update({ where: { id: tireSetId }, data: { isActive: true } });
      return ev;
    });
    return NextResponse.json(result, { status: 201 });
  }

  if (type === "UNINSTALL") {
    if (!tireSetId) return NextResponse.json({ error: "tireSetId required" }, { status: 400 });
    const result = await prisma.$transaction(async (tx) => {
      const ev = await tx.tireEvent.create({
        data: { carId, date: new Date(date), odometer, type, tireSetId, details, notes },
      });
      await tx.tireSet.update({ where: { id: tireSetId }, data: { isActive: false } });
      await tx.car.updateMany({ where: { id: carId, currentTireSetId: tireSetId }, data: { currentTireSetId: null } });
      return ev;
    });
    return NextResponse.json(result, { status: 201 });
  }

  // ROTATION or other event-only types
  const ev = await prisma.tireEvent.create({
    data: {
      carId,
      date: new Date(date),
      odometer,
      type,
      tireSetId: tireSetId ?? undefined,
      details,
      notes,
    },
  });
  return NextResponse.json(ev, { status: 201 });
}


