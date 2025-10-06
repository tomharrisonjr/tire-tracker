import { prisma } from "@/lib/prisma";
import NewCarForm from "./new-car-form";
import TireSetForms from "./tireset-forms";

async function getData() {
  const cars = await prisma.car.findMany({
    include: {
      currentTireSet: true,
      tireSets: true,
      tireEvents: {
        orderBy: { date: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });
  return cars;
}

export default async function DashboardPage() {
  const cars = await getData();
  return (
    <div className="min-vh-100 p-4 p-md-5 d-flex flex-column gap-4">
      <h1 className="h2 fw-semibold">Dashboard</h1>
      <NewCarForm />
      <TireSetForms />
      <div className="row g-3 row-cols-1 row-cols-sm-2 row-cols-lg-3">
        {cars.map((car) => {
          // compute miles for current tire set if possible
          const events = car.tireEvents;
          let milesOnActiveSet = 0;
          if (car.currentTireSetId) {
            const installs = events
              .filter((e) => e.type === "INSTALL" && e.tireSetId === car.currentTireSetId)
              .slice(-1);
            if (installs.length > 0) {
              const lastInstallOdo = installs[0].odometer;
              const lastEventOdo = events.length > 0 ? events[events.length - 1].odometer : lastInstallOdo;
              milesOnActiveSet = Math.max(0, lastEventOdo - lastInstallOdo);
            }
          }
          return (
            <div key={car.id} className="col">
              <div className="border rounded p-3 d-flex flex-column gap-2 h-100">
                <div className="d-flex align-items-baseline justify-content-between">
                  <h2 className="h5 fw-medium mb-0">{car.name}</h2>
                {car.currentTireSet ? (
                  <span className="small text-secondary">Active: {car.currentTireSet.name}</span>
                ) : (
                  <span className="small text-muted">No active tires</span>
                )}
                </div>
                <div className="small">
                  <div>Miles on active set: <strong>{milesOnActiveSet}</strong></div>
                  <div>Total events: {events.length}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


