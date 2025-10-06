import Link from "next/link";

export default function Home() {
  return (
    <div className="min-vh-100 p-4 p-md-5 d-flex flex-column gap-4">
      <header className="d-flex align-items-center justify-content-between">
        <h1 className="h2 fw-semibold">Tire Tracker</h1>
        <nav className="small">
          <Link href="/dashboard" className="text-decoration-underline">Dashboard</Link>
        </nav>
      </header>
      <main>
        <p className="text-secondary">
          Track tire mileage, rotations, and seasonal swaps for your cars.
        </p>
      </main>
    </div>
  );
}
