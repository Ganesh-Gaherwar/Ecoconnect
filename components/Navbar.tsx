import Link from "next/link";
import { createClient } from "../lib/supabase/server";
import { signOut } from "../app/auth-actions";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let hasNgo = false;
  if (user) {
    const { data } = await supabase.rpc("is_admin");
    isAdmin = !!data;
    const { count } = await supabase
      .from("ngos")
      .select("*", { count: "exact", head: true })
      .eq("owner_id", user.id);
    hasNgo = (count ?? 0) > 0;
  }

  const link = "rounded-full px-3 py-1.5 text-sm hover:bg-gray-100 hover:text-gray-900";
  return (
    <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-1 p-3">
      <Link href="/" className="mr-auto text-lg font-bold text-green-700">
        🌿 EcoConnect
      </Link>
      <Link href="/" className={link}>Events</Link>
      <Link href="/ngos" className={link}>NGOs</Link>
      {!user && (
        <>
          <Link href="/register-ngo" className={link}>Register NGO</Link>
          <Link href="/login" className={link}>Login</Link>
        </>
      )}
      {user && (
        <Link href={hasNgo ? "/dashboard" : "/register-ngo"} className={link}>
          {hasNgo ? "My Dashboard" : "Register NGO"}
        </Link>
      )}
      {isAdmin && <Link href="/admin" className={link}>Admin</Link>}
      {user && (
        <form action={signOut}>
          <button className={link}>Logout</button>
        </form>
      )}
    </nav>
  );
}