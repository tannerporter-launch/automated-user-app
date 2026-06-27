"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function login(formData: FormData) {
  const supabase = await createClient();
  const { email, password } = readCredentials(formData);

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const { email, password } = readCredentials(formData);

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  // When email confirmations are enabled, no session is returned until the
  // user verifies. Surface that instead of dropping them on a locked page.
  if (!data.session) {
    redirect(
      `/login?message=${encodeURIComponent(
        "Check your inbox to confirm your email, then sign in.",
      )}`,
    );
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
