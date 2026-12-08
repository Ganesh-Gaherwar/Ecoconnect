"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import { isLive } from "../../lib/events";

function s(f: FormData, k: string) {
  return String(f.get(k) ?? "").trim();
}

// datetime-local ची किंमत भारतीय वेळ (IST) धरतो
function ist(v: string) {
  if (!v) return null;
  const d = new Date(`${v.length === 16 ? v + ":00" : v}+05:30`);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/ngos");
}

export async function saveProfile(f: FormData) {
  const supabase = await createClient();
  await supabase
    .from("ngos")
    .update({
      about: s(f, "about"),
      office: s(f, "office"),
      phone: s(f, "phone"),
      email: s(f, "email"),
      social: s(f, "social"),
    })
    .eq("id", s(f, "ngo_id"));
  refresh();
}

export async function addEvent(f: FormData) {
  const supabase = await createClient();
  const title = s(f, "title");
  const place = s(f, "place");
  const starts = ist(s(f, "starts_at"));
  if (!title || !place || !starts) return;

  await supabase.from("events").insert({
    ngo_id: s(f, "ngo_id"),
    title,
    type: s(f, "type") || "Other",
    starts_at: starts,
    ends_at: ist(s(f, "ends_at")),
    place,
    capacity: Number(s(f, "capacity")) || 20,
    bring: s(f, "bring") || null,
  });
  refresh();
}

export async function cancelEvent(f: FormData) {
  const supabase = await createClient();
  await supabase.from("events").update({ cancelled: true }).eq("id", s(f, "id"));
  refresh();
}

export async function deleteEvent(f: FormData) {
  const supabase = await createClient();
  const id = s(f, "id");

  const { data: ev } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!ev || !isLive(ev)) return; // संपलेला इव्हेंट ठेवायचा

  const { count } = await supabase
    .from("registrations")
    .select("*", { count: "exact", head: true })
    .eq("event_id", id);
  if (count && count > 0) return; // नोंदणी असेल तर फक्त Cancel

  await supabase.from("events").delete().eq("id", id);
  refresh();
}