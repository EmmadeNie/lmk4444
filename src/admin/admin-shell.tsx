import { Link } from "@tanstack/react-router";
import { Loader2, LogOut } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { LmkLogo } from "@/components/site-shell";
import { adminLogin, adminLogout, getAdminStatus } from "./server";

export type AdminStatus = Awaited<ReturnType<typeof getAdminStatus>>;

/** Loads whether the admin is set up and signed in. */
export function useAdminStatus() {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [error, setError] = useState("");
  const refresh = () =>
    getAdminStatus()
      .then(setStatus)
      .catch(() => {
        // No server (a static preview): the editor still works, nothing can be published.
        setStatus({ passwordSet: false, publishingSet: false, signedIn: false });
        setError("The editor's server can't be reached.");
      });
  useEffect(() => {
    void refresh();
  }, []);
  return { status, error, refresh };
}

/** Wraps every admin screen: asks for the password when one is set, otherwise runs in try-out mode. */
export function AdminGate({ children }: { children: (status: AdminStatus) => ReactNode }) {
  const { status, refresh } = useAdminStatus();
  if (!status) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-muted-foreground">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (status.passwordSet && !status.signedIn) return <Login onDone={() => void refresh()} />;
  return <>{children(status)}</>;
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await adminLogin({ data: { password } });
      if (result.ok) onDone();
      else setError(result.error);
    } catch {
      setError("Couldn't reach the site. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <form onSubmit={submit} className="grid w-full max-w-sm gap-6 border border-structure/60 p-8">
        <div className="flex items-baseline gap-2">
          <LmkLogo />
          <span className="text-xs font-semibold uppercase text-muted-foreground">Editor</span>
        </div>
        <label className="grid gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-metadata">
            Password
          </span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full border border-structure/70 bg-background px-3 py-2.5 outline-none focus:border-interactive"
          />
        </label>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button
          type="submit"
          disabled={busy || !password}
          className="flex min-h-11 items-center justify-center gap-2 bg-discipline px-4 text-sm font-semibold uppercase text-primary-foreground transition-colors hover:bg-interactive disabled:opacity-40"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : null} Log in
        </button>
      </form>
    </div>
  );
}

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => void adminLogout().then(() => window.location.reload())}
      className="flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground hover:text-interactive"
    >
      <LogOut size={14} /> Log out
    </button>
  );
}

/** Explains what's missing when the editor can't publish yet. */
export function SetupNotice({ status }: { status: AdminStatus }) {
  if (status.passwordSet && status.publishingSet) return null;
  return (
    <div className="border border-commerce/60 bg-commerce/10 px-4 py-3 text-sm leading-relaxed">
      <strong className="font-semibold uppercase">Try-out mode.</strong>{" "}
      {status.passwordSet
        ? "Publishing isn't set up yet, so changes stay in this browser."
        : "The editor works, but there's no password and no publishing yet, so changes stay in this browser."}{" "}
      To finish the setup, add <code>ADMIN_PASSWORD</code> and <code>GITHUB_TOKEN</code> in Vercel
      (see <code>docs/site-editor.md</code>).
    </div>
  );
}

export function AdminHome({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background text-foreground">{children}</div>;
}

export function BackToPages() {
  return (
    <Link to="/admin" className="flex items-baseline gap-2" aria-label="All pages">
      <LmkLogo />
      <span className="text-xs font-semibold uppercase text-muted-foreground">Editor</span>
    </Link>
  );
}
