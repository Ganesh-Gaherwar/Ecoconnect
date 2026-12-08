import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import EventCard from "../../../components/EventCard";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: e } = await supabase
    .from("events")
    .select("*, ngos(id,name,logo_url)")
    .eq("id", id)
    .maybeSingle();
  if (!e)
    return (
      <p className="rounded-xl border p-4">
        This event was not found. It may have been removed.
      </p>
    );

  const { data: c } = await supabase
    .from("event_counts")
    .select("joined")
    .eq("event_id", id)
    .maybeSingle();

  return <EventCard e={e} joined={c?.joined ?? 0} ngo={e.ngos} />;
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="text-sm underline">
        ← All events
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p>Loading...</p>}>
          <Detail params={params} />
        </Suspense>
      </div>
    </main>
  );
}