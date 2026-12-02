import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MailCheckIcon } from "lucide-react";
import api from "@/api/axios";
import { settingsError } from "@/api/accountSettings";
import { useAuth } from "@/auth/useAuth";
import {
    BusyIcon,
    primaryAction,
    secondaryAction,
} from "@/components/workspace-ui";

/** Tokens remain in the URL fragment and are only submitted after an explicit action. */
export default function ConfirmEmailChange() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, loading, login, logout, refreshUser } = useAuth();
    const [link] = useState(() => {
        const params = new URLSearchParams(location.hash.slice(1));
        return {
            userId: params.get("userId"),
            newEmail: params.get("newEmail"),
            token: params.get("token"),
        };
    });
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const complete = Boolean(link.userId && link.newEmail && link.token);
    const matching = user?.userId.toLowerCase() === link.userId?.toLowerCase();
    const inputClass =
        "mt-2 h-11 w-full rounded-lg border border-border/45 bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/30";

    async function signIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            await login(email.trim(), password);
            setPassword("");
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "Sign-in failed. Check your email and password.",
                ),
            );
        } finally {
            setBusy(false);
        }
    }
    async function confirm() {
        if (busy || !complete || !matching) return;
        setBusy(true);
        setError("");
        try {
            await api.post("/account/settings/email/confirm", link);
            setDone(true);
            // Remove the token from this history entry after the operation succeeds.
            navigate("/settings/confirm-email", { replace: true });
            // A successful mutation must not be reported as failed if this read fails.
            await refreshUser().catch(() => null);
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "Your email could not be changed. Request a new link in Settings.",
                ),
            );
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
            <div className="w-full max-w-md rounded-xl border border-border/40 bg-card p-6 sm:p-8">
                <MailCheckIcon
                    size={26}
                    aria-hidden="true"
                    className="text-brand-secondary-highlight dark:text-secondary"
                />
                <h1 className="mt-5 text-2xl font-medium tracking-[-0.025em]">
                    {done
                        ? "Email address updated"
                        : "Confirm your email change"}
                </h1>
                {loading ? (
                    <p
                        role="status"
                        className="mt-4 text-sm text-muted-foreground"
                    >
                        Loading your account…
                    </p>
                ) : done ? (
                    <>
                        <p
                            role="status"
                            className="mt-3 text-sm leading-6 text-muted-foreground"
                        >
                            Your new email address is verified. Use it the next
                            time you sign in.
                        </p>
                        <Link
                            to="/settings?section=account"
                            className={`${primaryAction} mt-6 !text-sm`}
                        >
                            Back to Settings
                        </Link>
                    </>
                ) : !complete ? (
                    <>
                        <p
                            role="alert"
                            className="mt-3 text-sm leading-6 text-muted-foreground"
                        >
                            This confirmation link is incomplete. Request a new
                            email change from Settings.
                        </p>
                        <Link
                            to="/settings?section=account"
                            className={`${secondaryAction} mt-6 !text-sm`}
                        >
                            Open Settings
                        </Link>
                    </>
                ) : !user ? (
                    <>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Sign in with your current email address to confirm
                            this change.
                        </p>
                        <form
                            onSubmit={(event) => void signIn(event)}
                            className="mt-5"
                        >
                            <fieldset disabled={busy} className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="confirm-signin-email"
                                        className="text-sm font-medium"
                                    >
                                        Current email address
                                    </label>
                                    <input
                                        id="confirm-signin-email"
                                        type="email"
                                        required
                                        autoComplete="username"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="confirm-signin-password"
                                        className="text-sm font-medium"
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="confirm-signin-password"
                                        type="password"
                                        required
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className={`${primaryAction} !text-sm`}
                                >
                                    {busy && <BusyIcon />}Sign in
                                </button>
                            </fieldset>
                        </form>
                        <Link
                            to="/forgot-password"
                            className="mt-4 block text-sm text-muted-foreground underline underline-offset-4"
                        >
                            Forgot password?
                        </Link>
                    </>
                ) : !matching ? (
                    <>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            You’re signed in to a different account. Sign out,
                            then sign in to the account that requested this
                            change.
                        </p>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                setBusy(true);
                                setError("");
                                void logout()
                                    .catch((cause: unknown) =>
                                        setError(
                                            settingsError(
                                                cause,
                                                "You could not be signed out. Please try again.",
                                            ),
                                        ),
                                    )
                                    .finally(() => setBusy(false));
                            }}
                            className={`${secondaryAction} mt-5 !text-sm`}
                        >
                            Sign out
                        </button>
                    </>
                ) : (
                    <>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Change your sign-in email to{" "}
                            <strong className="break-all font-medium text-foreground">
                                {link.newEmail}
                            </strong>
                            ?
                        </p>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Your existing projects and profile stay with this
                            account.
                        </p>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void confirm()}
                            className={`${primaryAction} mt-6 !text-sm`}
                        >
                            {busy && <BusyIcon />}Confirm email change
                        </button>
                    </>
                )}
                {error && (
                    <p
                        role="alert"
                        className="mt-4 text-sm leading-6 text-destructive"
                    >
                        {error}
                    </p>
                )}
            </div>
        </main>
    );
}
