import Avatar from "../../components/Avatar";
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";

async function List() {
  const supabase = await createClient();
  const { data: ngos, error } = await supabase
    .from("ngos")
    .select("id,name,about,logo_url")
    .eq("status", "approved")
    .order("name");

  if (error) return <p className="text-red-600">Error: {error.message}</p>;
  if (!ngos || ngos.length === 0) return <p>No verified NGOs yet.</p>;

  return (
    <div className="flex flex-col gap-3">
      {ngos.map((n) => (
        <Link
          key={n.id}
          href={`/ngos/${n.id}`}
          className="flex items-center gap-3 rounded-xl border p-4 hover:bg-gray-50"
        >
          <Avatar name={n.name} url={n.logo_url} />
          <div>
            <b>{n.name} <span className="text-green-700">✔</span></b>
            <p className="text-sm text-gray-600">{n.about}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function NgosPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Verified NGOs in Pune</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <List />
      </Suspense>
    </main>
  );
}