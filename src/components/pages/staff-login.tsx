import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Eyebrow } from "@/components/cafe";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

type Mode = "signin" | "signup" | "forgot";
const headings = {
  staff: { signin: "Staff login", signup: "Create your staff login" },
  rider: { signin: "Rider login", signup: "Create your rider login" },
};

export function LoginPage({ role }: { role: "staff" | "rider" }) {
  const page = `${window.location.origin}${role === "rider" ? "/rider-login" : "/auth"}`;
  const [mode, setMode] = useState<Mode>("signin");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (next: Mode) => {
    setMode(next);
    setMessage("");
    setError("");
  };

  async function withProvider(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: page,
    });
    // On success the page moves on by itself.
    if (result.error) setError("That sign-in did not finish. Please try again.");
    if (!result.redirected) setBusy(false);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError("");
    setMessage("");
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(
          error.code === "email_not_confirmed"
            ? "Please open the confirmation link in your email first."
            : "That email and password do not match.",
        );
      }
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: page },
      });
      if (error) {
        setError(
          error.code === "weak_password"
            ? "Please choose a stronger password."
            : "That login could not be created. Please try again.",
        );
      } else if (!data.session) {
        setMessage("Check your email and open the link to finish.");
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) setError("The email could not be sent. Please try again in a few minutes.");
      else setMessage("If that email has a login, a link to choose a new password is on its way.");
    }
    setBusy(false);
  }

  return (
    <div className="container">
      <div className="booking booking-narrow booking-body">
        <div>
          <Eyebrow>Freehold Chicken Cafe</Eyebrow>
          <h1>{mode === "forgot" ? "Forgotten password" : headings[role][mode]}</h1>
        </div>
        {mode !== "forgot" && (
          <div className="booking-actions">
            <button
              type="button"
              className="btn btn-outline google-btn"
              disabled={busy}
              onClick={() => withProvider("google")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              onClick={() => withProvider("lovable")}
            >
              <LovableMark width={18} height={18} />
              Continue with Lovable
            </button>
          </div>
        )}
        <form className="form-panel booking-form" onSubmit={submit}>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          {mode !== "forgot" && (
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                minLength={mode === "signup" ? 8 : undefined}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="notice">
              {message}
            </p>
          )}
          <button className="btn" disabled={busy}>
            {mode === "signin" ? "Log in" : mode === "signup" ? "Create login" : "Email me a link"}
          </button>
          <div className="login-links">
            {mode === "signin" ? (
              <>
                <button type="button" className="text-link" onClick={() => change("signup")}>
                  First time here? Create a login
                </button>
                <button type="button" className="text-link" onClick={() => change("forgot")}>
                  Forgotten password
                </button>
              </>
            ) : (
              <button type="button" className="text-link" onClick={() => change("signin")}>
                Back to login
              </button>
            )}
          </div>
        </form>
        {role === "staff" ? (
          <p className="field-hint">
            Only the cafe’s staff email can see bookings and orders. Looking for a table?{" "}
            <Link to="/reserve" className="text-link">
              Reserve one here
            </Link>
          </p>
        ) : (
          <p className="field-hint">
            Use the email you gave the cafe. You will see only the deliveries given to you.
          </p>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "expired">("checking");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryLink] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery",
  );
  useEffect(() => {
    // The auth client consumes the recovery hash before getSession resolves. Keep the type first.
    supabase.auth
      .getSession()
      .then(({ data }) => setState(data.session && recoveryLink ? "ready" : "expired"));
  }, [recoveryLink]);
  return (
    <div className="container">
      <div className="booking booking-narrow booking-body">
        <h1>Choose a new password</h1>
        {state === "checking" && <p role="status">Checking your link…</p>}
        {state === "expired" && (
          <>
            <p>This link has expired or was already used. Ask for a new one.</p>
            <Link to="/auth" className="btn">
              Staff login
            </Link>
            <Link to="/rider-login" className="btn btn-outline">
              Rider login
            </Link>
          </>
        )}
        {state === "ready" && (
          <form
            className="form-panel booking-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              const password = String(new FormData(e.currentTarget).get("password"));
              const { error } = await supabase.auth.updateUser({ password });
              setBusy(false);
              if (error) {
                setError("That password could not be saved. Try a stronger or different one.");
              } else {
                // Riders and staff share this page; send each to their own.
                const { data } = await supabase.from("user_roles").select("role");
                const isRider = data?.length === 1 && data[0]?.role === "rider";
                navigate({ to: isRider ? "/rider" : "/staff", replace: true });
              }
            }}
          >
            <label>
              New password
              <input
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <button className="btn" disabled={busy}>
              Save password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
