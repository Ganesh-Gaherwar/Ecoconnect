import Avatar from "../../components/Avatar";
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import { setStatus } from "./actions";

async function Pending() {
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
        </Link>
        .
      </p>
    );

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return <p>You do not have access to this page.</p>;

  const { data: ngos, error } = await supabase
    .from("ngos")
    .select("*")
    .eq("status", "pending")
    .order("created_at");

  if (error) return <p className="text-red-600">Error: {error.message}</p>;
  if (!ngos || ngos.length === 0) return <p>Nothing pending. 🎉</p>;
    const docs = await Promise.all(
    ngos.map(async (n) =>
      n.reg_doc_url
        ? (await supabase.storage.from("ngo-docs").createSignedUrl(n.reg_doc_url, 600)).data?.signedUrl ?? null
        : null
    )
  );

  return (
    <div className="flex flex-col gap-4">
      {ngos.map((n, i) => (
        <div key={n.id} className="rounded border p-4">
                    <div className="flex items-center gap-3">
            <Avatar name={n.name} url={n.logo_url} />
            <h2 className="text-lg font-semibold">{n.name}</h2>
          </div>
          <p className="text-sm text-gray-600">{n.about}</p>
          <p className="mt-2 text-sm">
            Reg. no: {n.reg_number}
            <br />
            Office: {n.office || "—"}
            <br />
            Phone: {n.phone || "—"} · Email: {n.email || "—"}
            <br />
            Links: {n.social || "—"}
                        <br />
            Certificate:{" "}
            {docs[i] ? (
              <a href={docs[i]!} target="_blank" rel="noreferrer" className="underline">
                View certificate
              </a>
            ) : (
              "not uploaded"
            )}
          </p>
          <form action={setStatus} className="mt-3 flex flex-col gap-2">
            <input type="hidden" name="id" value={n.id} />
            <input
              name="reason"
              placeholder="Reason (only needed if rejecting)"
              className="rounded border p-2"
            />
            <div className="flex gap-2">
              <button
                name="status"
                value="approved"
                className="rounded bg-green-700 px-4 py-2 font-semibold text-white"
              >
                Approve
              </button>
              <button
                name="status"
                value="rejected"
                className="rounded bg-red-700 px-4 py-2 font-semibold text-white"
              >
                Reject
              </button>
            </div>
          </form>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Admin · Pending NGOs</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Pending />
      </Suspense>
    </main>
  );
}