"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function EventActions({
  eventId,
  title,
  when,
  place,
  full,
}: {
  eventId: string;
  title: string;
  when: string;
  place: string;
  full: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (!name.trim() || digits.length !== 10) {
      setMsg("Enter your name and a valid 10-digit mobile number.");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("registrations")
      .insert({ event_id: eventId, name: name.trim(), phone: digits });
    setBusy(false);
        if (error) {
      setMsg(
        error.code === "23505"
          ? "This number is already registered for this event."
          : error.message.includes("EVENT_FULL")
          ? "Sorry, this event just got full."
          : "Could not register. Please try again."
      );
      router.refresh();
      return;
    }
    setDone(true);
    router.refresh();
  }

  function share() {
        const text = `${title}\nDate: ${when}\nPlace: ${place}\nVolunteer with me: ${window.location.origin}/events/${eventId}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }

  const input = "w-full rounded border p-2";
  return (
    <div className="mt-3">
      {done ? (
        <p className="font-semibold text-green-700">You’re in! The NGO will contact you. ✅</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            disabled={full}
            onClick={() => setOpen(!open)}
            className="rounded bg-green-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
          >
            {full ? "Event full" : "I’m coming"}
          </button>
          <button onClick={share} className="rounded border px-4 py-2">
            Share on WhatsApp
          </button>
        </div>
      )}
      {open && !done && (
        <form onSubmit={join} className="mt-3 flex flex-col gap-2">
          <input className={input} placeholder="Your name" value={name}
            onChange={(e) => setName(e.target.value)} />
          <input className={input} inputMode="tel" placeholder="10-digit mobile number" value={phone}
            onChange={(e) => setPhone(e.target.value)} />
          <button disabled={busy} className="rounded bg-green-700 px-4 py-2 font-semibold text-white">
            {busy ? "Saving..." : "Confirm"}
          </button>
        </form>
      )}
      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
    </div>
  );
}