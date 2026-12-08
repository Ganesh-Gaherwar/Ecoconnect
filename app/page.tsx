import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { isLive, isWeekend } from "../lib/events";
import EventCard from "../components/EventCard";

const TYPES = ["All", "Cleanup", "Plantation", "Beach Cleanup", "Waste Collection", "Other"];
type SP = { q?: string; wk?: string; type?: string };

async function Feed({ searchParams }: { searchParams: Promise<SP> }) {
  const { q = "", wk, type = "All" } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("events")
    .select("*, ngos(id,name,logo_url)")
    .order("starts_at")
    .limit(300);
  const { data: counts } = await supabase.from("event_counts").select("*");
  const joined = new Map((counts ?? []).map((c) => [c.event_id, c.joined]));

  const needle = q.toLowerCase().trim();
  const list = (data ?? []).filter(
    (e) =>
      isLive(e) &&
      (type === "All" || e.type === type) &&
      (wk !== "1" || isWeekend(e.starts_at)) &&
      (!needle ||
        `${e.title} ${e.place} ${e.type} ${e.bring ?? ""} ${e.ngos?.name ?? ""}`
          .toLowerCase()
          .includes(needle))
  );

  const link = (o: Partial<SP>) => {
    const m = { q, wk, type, ...o };
    const p = new URLSearchParams();
    if (m.q) p.set("q", m.q);
    if (m.wk === "1") p.set("wk", "1");
    if (m.type && m.type !== "All") p.set("type", m.type);
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };
  const chip = "rounded-full border px-3 py-1.5 text-sm";
  const on = "bg-green-700 text-white border-green-700";

  return (
    <>
      <form action="/" className="mb-3 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="🔍 Search by area, event or NGO (e.g. Baner, plantation)"
          className="w-full rounded border p-2"
        />
        {wk === "1" && <input type="hidden" name="wk" value="1" />}
        {type !== "All" && <input type="hidden" name="type" value={type} />}
        <button className="rounded bg-green-700 px-4 font-semibold text-white">Go</button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={link({ wk: wk === "1" ? "" : "1" })} className={`${chip} ${wk === "1" ? on : ""}`}>
          📅 This weekend
        </Link>
        {TYPES.map((t) => (
          <Link key={t} href={link({ type: t })} className={`${chip} ${type === t ? on : ""}`}>
            {t}
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border p-4 text-gray-600">
          No events match. Try another search or filter.
        </p>
      ) : (
        list.map((e) => (
          <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} ngo={e.ngos} />
        ))
      )}
    </>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-1 text-3xl font-bold">🌿 EcoConnect Pune</h1>
      <p className="mb-3 text-gray-600">Find clean-up and tree-plantation events this weekend.</p>
      
      <Suspense fallback={<p>Loading events...</p>}>
        <Feed searchParams={searchParams} />
      </Suspense>
    </main>
  );
}