"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import Avatar from "./Avatar";

export default function LogoUpload({
  ngoId,
  name,
  current,
}: {
  ngoId: string;
  name: string;
  current: string | null;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg("");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
      return setMsg("Use a PNG, JPG or WebP image.");
    if (file.size > 2 * 1024 * 1024) return setMsg("Image must be under 2 MB.");

    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return setMsg("Please log in again.");
    }
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${user.id}/logo-${Date.now()}.${ext}`;
    const up = await supabase.storage.from("logos").upload(path, file);
    if (up.error) {
      setBusy(false);
      return setMsg(up.error.message);
    }
    const url = supabase.storage.from("logos").getPublicUrl(path).data.publicUrl;
    const { error } = await supabase.from("ngos").update({ logo_url: url }).eq("id", ngoId);
    setBusy(false);
    if (error) return setMsg(error.message);
    router.refresh();
  }

  return (
    <div className="mt-3 flex items-center gap-4">
      <Avatar name={name} url={current} size={64} />
      <div>
        <label className="cursor-pointer rounded border px-3 py-1.5 text-sm">
          {busy ? "Uploading..." : "Change logo"}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} className="hidden" />
        </label>
        {msg && <p className="mt-1 text-sm text-red-600">{msg}</p>}
      </div>
    </div>
  );
}