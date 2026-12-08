"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";

export async function setStatus(formData: FormData) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return;

  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (status !== "approved" && status !== "rejected") return;
  const reason = String(formData.get("reason") ?? "");

  await supabase
    .from("ngos")
    .update({
      status,
      reject_reason: status === "rejected" ? reason : null,
    })
    .eq("id", id);

  revalidatePath("/admin");
}