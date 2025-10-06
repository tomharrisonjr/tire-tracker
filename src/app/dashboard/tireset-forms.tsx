"use client";
import { useEffect, useMemo, useState } from "react";

type Car = {
  id: string;
  name: string;
  currentTireSetId: string | null;
};

type TireSet = {
  id: string;
  name: string;
  type: "ALL_SEASON" | "WINTER";
};

export default function TireSetForms() {
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCar, setSelectedCar] = useState<string>("");
  const [sets, setSets] = useState<TireSet[]>([]);

  // Create tire set
  const [setType, setSetType] = useState<"ALL_SEASON" | "WINTER">("ALL_SEASON");
  const [setName, setSetName] = useState("");
  const [setSize, setSetSize] = useState("");

  // Install / Rotate / Seasonal swap
  const [odo, setOdo] = useState<number | "">("");
  const [installSetId, setInstallSetId] = useState("");
  const [swapFromId, setSwapFromId] = useState("");
  const [swapToId, setSwapToId] = useState("");

  useEffect(() => {
    fetch("/api/cars").then(r => r.json()).then((data) => {
      setCars(data);
      if (!selectedCar && data.length) setSelectedCar(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedCar) return;
    fetch(`/api/tiresets?carId=${selectedCar}`).then(r => r.json()).then(setSets);
  }, [selectedCar]);

  const activeTireSetId = useMemo(() => cars.find(c => c.id === selectedCar)?.currentTireSetId ?? null, [cars, selectedCar]);

  async function createSet(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCar) return;
    await fetch("/api/tiresets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: selectedCar, type: setType, name: setName, size: setSetSize }),
    });
    setSetName("");
    setSetSize("");
    const list = await fetch(`/api/tiresets?carId=${selectedCar}`).then(r => r.json());
    setSets(list);
  }

  async function installSet(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCar || !installSetId || odo === "") return;
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: selectedCar, type: "INSTALL", tireSetId: installSetId, odometer: Number(odo), date: new Date().toISOString() }),
    });
    setInstallSetId("");
    const list = await fetch("/api/cars").then(r => r.json());
    setCars(list);
  }

  async function rotate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCar || odo === "") return;
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: selectedCar, type: "ROTATION", odometer: Number(odo), date: new Date().toISOString(), details: { note: "Front<->Rear" } }),
    });
  }

  async function seasonalSwap(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCar || !swapFromId || !swapToId || odo === "") return;
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: selectedCar, type: "SEASON_SWAP", odometer: Number(odo), date: new Date().toISOString(), tireSetId: swapToId, details: { fromSetId: swapFromId, toSetId: swapToId } }),
    });
    const list = await fetch("/api/cars").then(r => r.json());
    setCars(list);
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex flex-wrap gap-2 align-items-end">
        <label className="small d-flex align-items-center gap-2">
          Car
          <select className="form-select form-select-sm w-auto" value={selectedCar} onChange={(e) => setSelectedCar(e.target.value)}>
            {cars.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="small d-flex align-items-center gap-2">
          Odometer
          <input className="form-control form-control-sm" style={{ width: 140 }} value={odo} onChange={(e) => setOdo(e.target.value === "" ? "" : Number(e.target.value))} />
        </label>
      </div>

      <form onSubmit={createSet} className="border rounded p-3 d-flex flex-column gap-2">
        <h3 className="fw-medium">Create Tire Set</h3>
        <div className="d-flex flex-wrap gap-2">
          <select className="form-select w-auto" value={setType} onChange={(e) => setSetType(e.target.value as any)}>
            <option value="ALL_SEASON">All-season</option>
            <option value="WINTER">Winter</option>
          </select>
          <input className="form-control w-auto" placeholder="Name" value={setName} onChange={(e) => setSetName(e.target.value)} required />
          <input className="form-control w-auto" placeholder="Size" value={setSetSize} onChange={(e) => setSetSize(e.target.value)} required />
          <button className="btn btn-dark">Create</button>
        </div>
      </form>

      <form onSubmit={installSet} className="border rounded p-3 d-flex flex-column gap-2">
        <h3 className="fw-medium">Install Tire Set</h3>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <select className="form-select w-auto" value={installSetId} onChange={(e) => setInstallSetId(e.target.value)}>
            <option value="">Select set</option>
            {sets.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
            ))}
          </select>
          <button className="btn btn-dark">Install</button>
        </div>
      </form>

      <form onSubmit={rotate} className="border rounded p-3 d-flex flex-column gap-2">
        <h3 className="fw-medium">Log Rotation</h3>
        <button className="btn btn-dark">Log Rotation</button>
      </form>

      <form onSubmit={seasonalSwap} className="border rounded p-3 d-flex flex-column gap-2">
        <h3 className="fw-medium">Seasonal Swap</h3>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <select className="form-select w-auto" value={swapFromId} onChange={(e) => setSwapFromId(e.target.value)}>
            <option value="">From set</option>
            {sets.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
            ))}
          </select>
          <span>→</span>
          <select className="form-select w-auto" value={swapToId} onChange={(e) => setSwapToId(e.target.value)}>
            <option value="">To set</option>
            {sets.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
            ))}
          </select>
          <button className="btn btn-dark">Swap</button>
        </div>
      </form>
    </div>
  );
}


