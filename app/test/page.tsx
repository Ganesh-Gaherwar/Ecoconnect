import { Suspense } from "react";
import { createClient } from "../../lib/supabase/server";

async function Status() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ngos").select("*");
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <p>Error: {error ? error.message : "none"}</p>
      <p>NGOs found: {data ? data.length : 0}</p>
      <p>Logged in as: {user ? user.email : "nobody"}</p>
    </>
  );
}

export default function TestPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Supabase test</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Status />
      </Suspense>
    </main>
  );
}