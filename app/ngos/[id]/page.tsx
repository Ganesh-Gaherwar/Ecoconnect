import Avatar from "../../../components/Avatar";
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import { isLive } from "../../../lib/events";
import EventCard from "../../../components/EventCard";

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: ngo } = await supabase
    .from("ngos")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!ngo) return <p>NGO not found.</p>;

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("ngo_id", id)
    .order("starts_at");
  const list = events ?? [];

  const { data: counts } = list.length
    ? await supabase
        .from("event_counts")
        .select("*")
        .in("event_id", list.map((e) => e.id))
    : { data: [] };
  const joined = new Map((counts ?? []).map((c) => [c.event_id, c.joined]));

  const upcoming = list.filter((e) => isLive(e));
  const past = list.filter((e) => !isLive(e)).reverse();

  return (
    <>
      <div className="mb-6 rounded-xl border p-4">
        <div className="flex items-center gap-4">
          <Avatar name={ngo.name} url={ngo.logo_url} size={80} />
          <div>
            <h1 className="text-2xl font-bold">
              {ngo.name} <span className="text-green-700">✔</span>
            </h1>
            <p className="text-sm text-gray-600">Verified NGO</p>
          </div>
        </div>
        <p className="mt-3">{ngo.about}</p>
        <p className="mt-3 text-sm">
          🏢 {ngo.office || "—"}
          <br />
          📞 {ngo.phone || "—"}
          <br />
          ✉️ {ngo.email || "—"}
          <br />
          📄 {ngo.reg_number}
          {ngo.social && (
            <>
              <br />
              🔗 {ngo.social}
            </>
          )}
        </p>
      </div>

      <h2 className="mb-2 text-xl font-semibold">Upcoming events</h2>
      {upcoming.length ? (
        upcoming.map((e) => <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} />)
      ) : (
        <p className="mb-4 text-gray-600">No upcoming events.</p>
      )}

      <h2 className="mb-2 mt-6 text-xl font-semibold">Past events</h2>
      {past.length ? (
        past.map((e) => <EventCard key={e.id} e={e} joined={joined.get(e.id) ?? 0} />)
      ) : (
        <p className="text-gray-600">No past events yet.</p>
      )}
    </>
  );
}

export default function NgoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/ngos" className="text-sm underline">
        ← All NGOs
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p>Loading...</p>}>
          <Profile params={params} />
        </Suspense>
      </div>
    </main>
  );
}