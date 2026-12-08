import LogoUpload from "../../components/LogoUpload";
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import { fmt, isLive } from "../../lib/events";
import { saveProfile, addEvent, cancelEvent, deleteEvent } from "./actions";

const TYPES = ["Cleanup", "Plantation", "Beach Cleanup", "Waste Collection", "Other"];
const input = "w-full rounded border p-2";
const label = "mt-2 block text-sm text-gray-600";

async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return (
      <p>
        Please{" "}
        <Link href="/login" className="underline">
          log in
        </Link>{" "}
        first.
      </p>
    );

  const { data: ngo } = await supabase
    .from("ngos")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!ngo)
    return (
      <p>
        You have not registered an NGO yet.{" "}
        <Link href="/register-ngo" className="underline">
          Register your NGO
        </Link>
      </p>
    );
  if (ngo.status === "pending")
    return (
      <p>
        <b>{ngo.name}</b> is <b>pending verification</b>. You can add events once it is approved.
      </p>
    );
  if (ngo.status === "rejected")
    return (
      <p>
        Your application for <b>{ngo.name}</b> was not approved.
        {ngo.reject_reason ? ` Reason: ${ngo.reject_reason}` : ""}
      </p>
    );

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("ngo_id", ngo.id)
    .order("starts_at", { ascending: false });
  const list = events ?? [];

  const { data: regs } = list.length
    ? await supabase
        .from("registrations")
        .select("event_id,name,phone")
        .in("event_id", list.map((e) => e.id))
    : { data: [] };

  return (
    <>
      <div className="mb-6 rounded-xl border p-4">
        <h1 className="text-2xl font-bold">{ngo.name} ✔</h1>
        <p className="text-sm text-gray-600">NGO dashboard</p>
                <LogoUpload ngoId={ngo.id} name={ngo.name} current={ngo.logo_url} />
        <Link href={`/ngos/${ngo.id}`} className="mt-2 inline-block text-sm underline">
          View public profile
        </Link>
      </div>

      <form action={saveProfile} className="mb-6 rounded-xl border p-4">
        <h2 className="mb-2 text-lg font-semibold">Edit NGO profile</h2>
        <input type="hidden" name="ngo_id" value={ngo.id} />
        <label className={label}>About us</label>
        <textarea name="about" rows={3} defaultValue={ngo.about ?? ""} className={input} />
        <label className={label}>Office address</label>
        <input name="office" defaultValue={ngo.office ?? ""} className={input} />
        <label className={label}>Phone</label>
        <input name="phone" defaultValue={ngo.phone ?? ""} className={input} />
        <label className={label}>Email</label>
        <input name="email" defaultValue={ngo.email ?? ""} className={input} />
        <label className={label}>Website / Instagram / Facebook</label>
        <input name="social" defaultValue={ngo.social ?? ""} className={input} />
        <button className="mt-3 rounded bg-green-700 px-4 py-2 font-semibold text-white">
          Save profile
        </button>
      </form>

      <form action={addEvent} className="mb-6 rounded-xl border p-4">
        <h2 className="mb-2 text-lg font-semibold">+ Add a new event</h2>
        <input type="hidden" name="ngo_id" value={ngo.id} />
        <label className={label}>Event title</label>
        <input name="title" required className={input} placeholder="e.g. Lake clean-up at Pashan" />
        <label className={label}>Event type (can differ for every event)</label>
        <select name="type" className={input}>
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label className={label}>Start date &amp; time</label>
        <input name="starts_at" type="datetime-local" required className={input} />
        <label className={label}>End date &amp; time (optional, for multi-day trips)</label>
        <input name="ends_at" type="datetime-local" className={input} />
        <label className={label}>Location</label>
        <input name="place" required className={input} placeholder="Place, area" />
        <label className={label}>Volunteers needed</label>
        <input name="capacity" type="number" min={1} defaultValue={20} className={input} />
        <label className={label}>What should volunteers bring?</label>
        <input name="bring" className={input} placeholder="Gloves, water bottle" />
        <button className="mt-3 rounded bg-green-700 px-4 py-2 font-semibold text-white">
          Publish event
        </button>
      </form>

      <h2 className="mb-2 text-xl font-semibold">Your events</h2>
      {list.length === 0 && <p className="text-gray-600">No events yet.</p>}
      {list.map((e) => {
        const r = (regs ?? []).filter((x) => x.event_id === e.id);
        const live = isLive(e);
        const status = e.cancelled ? "cancelled" : live ? "upcoming" : "completed";
        return (
          <div key={e.id} className="mb-3 rounded-xl border p-4">
            <b>{e.title}</b>{" "}
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-800">{e.type}</span>{" "}
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-800">{status}</span>
            <p className="text-sm text-gray-600">
              {fmt(e.starts_at)} · {r.length}/{e.capacity} joined
            </p>

            <details className="mt-2">
              <summary className="cursor-pointer text-sm">Registered volunteers ({r.length})</summary>
              {r.length ? (
                r.map((v, i) => (
                  <p key={i} className="py-0.5 text-sm text-gray-600">
                    👤 {v.name} · 📞 {v.phone}
                  </p>
                ))
              ) : (
                <p className="text-sm text-gray-600">No sign-ups yet.</p>
              )}
            </details>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {live && !e.cancelled && (
                <form action={cancelEvent}>
                  <input type="hidden" name="id" value={e.id} />
                  <button className="rounded border px-3 py-1.5 text-sm">Cancel event</button>
                </form>
              )}
              {!live ? (
                <span className="text-sm text-gray-600">Past events are kept as your record.</span>
              ) : r.length > 0 ? (
                <span className="text-sm text-gray-600">Has sign-ups: cancel instead of deleting.</span>
              ) : (
                <details>
                  <summary className="cursor-pointer rounded bg-red-700 px-3 py-1.5 text-sm font-semibold text-white">
                    Delete
                  </summary>
                  <form action={deleteEvent} className="mt-2">
                    <input type="hidden" name="id" value={e.id} />
                    <span className="text-sm">Delete permanently? </span>
                    <button className="rounded bg-red-700 px-3 py-1.5 text-sm font-semibold text-white">
                      Yes, delete
                    </button>
                  </form>
                </details>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}