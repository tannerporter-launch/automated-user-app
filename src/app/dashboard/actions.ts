"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Persists the bio onto the signed-in user's Supabase auth metadata. updateUser
// always targets the current authenticated session, so a user can only ever
// edit their own profile — no table or RLS policy required.
export async function updateBio(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const bio = String(formData.get("bio") ?? "")
    .trim()
    .slice(0, 500);

  const { error } = await supabase.auth.updateUser({ data: { bio } });

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?saved=1");
}
