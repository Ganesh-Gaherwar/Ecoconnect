"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

const extOf = (t: string) =>
  t === "application/pdf" ? "pdf" : t === "image/png" ? "png" : t === "image/webp" ? "webp" : "jpg";

export default function RegisterNgoPage() {
  const supabase = createClient();
  const router = useRouter();
  const [f, setF] = useState({
    name: "", about: "", office: "", phone: "", email: "", social: "", reg_number: "",
  });
  const [logo, setLogo] = useState<File | null>(null);
  const [doc, setDoc] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function set(k: string, v: string) {
    setF({ ...f, [k]: v });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!doc) return setMsg("Please upload your registration certificate (PDF or photo).");
    if (doc.size > 5 * 1024 * 1024) return setMsg("Certificate must be under 5 MB.");
    if (logo && logo.size > 2 * 1024 * 1024) return setMsg("Logo must be under 2 MB.");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    setBusy(true);
    const stamp = Date.now();

    const docPath = `${user.id}/cert-${stamp}.${extOf(doc.type)}`;
    const d = await supabase.storage.from("ngo-docs").upload(docPath, doc);
    if (d.error) {
      setBusy(false);
      return setMsg("Certificate upload failed: " + d.error.message);
    }

    let logoUrl: string | null = null;
    if (logo) {
      const logoPath = `${user.id}/logo-${stamp}.${extOf(logo.type)}`;
      const l = await supabase.storage.from("logos").upload(logoPath, logo);
      if (l.error) {
        setBusy(false);
        return setMsg("Logo upload failed: " + l.error.message);
      }
      logoUrl = supabase.storage.from("logos").getPublicUrl(logoPath).data.publicUrl;
    }

    const { error } = await supabase.from("ngos").insert({
      ...f,
      owner_id: user.id,
      status: "pending",
      reg_doc_url: docPath,
      logo_url: logoUrl,
    });
    setBusy(false);
        if (error)
      return setMsg(
        error.code === "23505"
          ? "You have already registered an NGO with this account."
          : error.message
      );
    setDone(true);
  }

  if (done)
    return (
      <main className="mx-auto max-w-lg p-6">
        <h1 className="mb-2 text-2xl font-bold">Application received ✅</h1>
        <p>
          Status: <b>Pending verification</b>. Our team will check your details and approve your NGO profile.
        </p>
      </main>
    );

  const input = "rounded border p-2";
  const label = "text-sm text-gray-600";
  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="mb-4 text-2xl font-bold">Register your NGO</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className={input} placeholder="NGO name" required
          value={f.name} onChange={(e) => set("name", e.target.value)} />
        <textarea className={input} rows={3} placeholder="About your work"
          value={f.about} onChange={(e) => set("about", e.target.value)} />
        <input className={input} placeholder="Registration number (Trust / Society / Section 8)" required
          value={f.reg_number} onChange={(e) => set("reg_number", e.target.value)} />
        <input className={input} placeholder="Office address"
          value={f.office} onChange={(e) => set("office", e.target.value)} />
        <input className={input} placeholder="Contact phone"
          value={f.phone} onChange={(e) => set("phone", e.target.value)} />
        <input className={input} type="email" placeholder="Contact email"
          value={f.email} onChange={(e) => set("email", e.target.value)} />
        <input className={input} placeholder="Website / Instagram / Facebook"
          value={f.social} onChange={(e) => set("social", e.target.value)} />

        <label className={label}>Registration certificate (PDF or photo, max 5 MB) *</label>
        <input type="file" accept="application/pdf,image/png,image/jpeg,image/webp"
          onChange={(e) => setDoc(e.target.files?.[0] ?? null)} />

        <label className={label}>Logo (optional, PNG/JPG/WebP, max 2 MB)</label>
        <input type="file" accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />

        <button disabled={busy} className="rounded bg-green-700 p-2 font-semibold text-white disabled:opacity-60">
          {busy ? "Uploading..." : "Submit for verification"}
        </button>
      </form>
      {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
    </main>
  );
}