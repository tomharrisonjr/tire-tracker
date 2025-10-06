"use client";
import { useState } from "react";

export default function NewCarForm() {
  const [name, setName] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, make, model, year: year === "" ? undefined : Number(year) }),
      });
      if (!res.ok) throw new Error("Failed to create car");
      window.location.reload();
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="d-flex flex-column gap-2 p-3 border rounded">
      <h3 className="fw-medium">Add Car</h3>
      <div className="row g-2 row-cols-1 row-cols-sm-2">
        <div className="col"><input className="form-control" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="col"><input className="form-control" placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} /></div>
        <div className="col"><input className="form-control" placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} /></div>
        <div className="col"><input className="form-control" placeholder="Year" value={year} onChange={(e) => setYear(e.target.value === "" ? "" : Number(e.target.value))} /></div>
      </div>
      <button disabled={submitting} className="btn btn-dark disabled:opacity-50">Create</button>
    </form>
  );
}


