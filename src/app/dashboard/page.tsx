import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateBio } from "./actions";

type SearchParams = Promise<{ saved?: string; error?: string }>;

// Protected route. Middleware already redirects unauthenticated requests, but
// we re-check here so the page is never rendered without a verified user.
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { saved, error } = await searchParams;
  const bio = (user.user_metadata?.bio as string | undefined) ?? "";

  const joined = user.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-2xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                ● Authenticated session
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Account dashboard
              </h1>
            </div>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-white dark:hover:bg-slate-800"
              >
                Sign out
              </button>
            </form>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Email" value={user.email ?? "—"} />
            <Field label="User ID" value={user.id} mono />
            <Field label="Provider" value={user.app_metadata?.provider ?? "email"} />
            <Field label="Member since" value={joined} />
          </dl>
        </div>

        {/* Settings card — edit profile bio */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Profile settings
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tell others a little about yourself. This is saved to your account.
          </p>

          {saved ? (
            <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              Profile saved.
            </p>
          ) : null}
          {error ? (
            <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <form action={updateBio} className="mt-5 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={500}
                defaultValue={bio}
                placeholder="A short bio (up to 500 characters)…"
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-slate-400 dark:focus:ring-white/10"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/30 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Save profile
              </button>
            </div>
          </form>
        </div>

        <p className="px-2 text-center text-xs text-slate-400 dark:text-slate-500">
          Routes here are gated by cookie-based session verification in{" "}
          <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs dark:bg-slate-800">
            src/proxy.ts
          </code>{" "}
          and re-checked server-side before render.
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40">
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </dt>
      <dd
        className={`mt-1 truncate text-sm text-slate-900 dark:text-white ${
          mono ? "font-mono text-xs" : ""
        }`}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}
