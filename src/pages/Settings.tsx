import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    BellIcon,
    CheckIcon,
    EyeIcon,
    LockKeyholeIcon,
    MailIcon,
    MonitorIcon,
    MoonIcon,
    PaletteIcon,
    RefreshCwIcon,
    ShieldCheckIcon,
    SunIcon,
    UserRoundIcon,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/api/axios";
import {
    getAccountSettings,
    saveNotificationPreferences,
    settingsError,
    type AccountSettings,
    type NotificationPreferences,
} from "@/api/accountSettings";
import { useAuth } from "@/auth/useAuth";
import DashboardMainNav from "@/components/DashboardMainNav";
import LoadingState from "@/components/LoadingState";
import { Switch } from "@/components/ui/switch";
import {
    BusyIcon,
    primaryAction,
    quietAction,
    secondaryAction,
} from "@/components/workspace-ui";
import { useAppTheme, type ThemePreference } from "@/theme/useAppTheme";

const sections = [
    { id: "account", label: "Account", icon: UserRoundIcon },
    { id: "security", label: "Security", icon: LockKeyholeIcon },
    { id: "notifications", label: "Notifications", icon: BellIcon },
    { id: "appearance", label: "Appearance", icon: PaletteIcon },
    { id: "privacy", label: "Privacy", icon: EyeIcon },
] as const;
type SectionId = (typeof sections)[number]["id"];
const inputClass =
    "h-11 w-full rounded-lg border border-border/50 bg-background px-3 text-base outline-none placeholder:text-muted-foreground/60 focus-visible:border-ring/50 focus-visible:ring-2 focus-visible:ring-ring/15 disabled:opacity-60 sm:text-sm dark:border-border/35";
const actionClass = `${primaryAction} !text-sm`;
const secondaryClass = `${secondaryAction} !border-border/45 !text-sm dark:!border-border/35`;

export default function Settings() {
    const { user } = useAuth();
    return <SettingsPage key={user?.userId} />;
}

function SettingsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const requested = searchParams.get("section");
    const active: SectionId = sections.some((s) => s.id === requested)
        ? (requested as SectionId)
        : "account";
    const [settings, setSettings] = useState<AccountSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);
    const { user } = useAuth();

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");
        void getAccountSettings(controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) setSettings(data);
            })
            .catch((cause: unknown) => {
                if (!controller.signal.aborted)
                    setError(
                        settingsError(
                            cause,
                            "Your settings could not be loaded. Please try again.",
                        ),
                    );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [version]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-50 border-b border-border/30 bg-background">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <DashboardMainNav />
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
                <h1 className="text-2xl font-medium tracking-[-0.035em] sm:text-3xl">
                    Settings
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Manage your account, preferences and privacy.
                </p>
                <div className="mt-7 grid min-w-0 items-start gap-6 md:grid-cols-[176px_minmax(0,1fr)] md:gap-9">
                    <nav
                        aria-label="Settings sections"
                        className="flex gap-1 overflow-x-auto pb-1 md:sticky md:top-24 md:flex-col"
                    >
                        {sections
                            .filter(
                                (s) => s.id !== "privacy" || user?.isAllocat,
                            )
                            .map(({ id, label, icon: Icon }) => (
                                <Link
                                    key={id}
                                    to={`?section=${id}`}
                                    aria-current={
                                        active === id ? "page" : undefined
                                    }
                                    className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg border-l-2 px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/35 motion-reduce:transition-none ${active === id ? "border-brand-secondary-highlight text-brand-secondary-highlight dark:border-secondary dark:text-secondary" : "border-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground"}`}
                                >
                                    <Icon size={16} aria-hidden="true" />
                                    {label}
                                </Link>
                            ))}
                    </nav>
                    <div className="min-w-0 max-w-3xl">
                        {loading ? (
                            <LoadingState
                                label="Loading your settings"
                                className="min-h-72"
                            />
                        ) : error || !settings ? (
                            <div
                                role="alert"
                                className="rounded-xl border border-border/40 bg-card p-6"
                            >
                                <p className="text-sm leading-6">
                                    {error ||
                                        "Your settings could not be loaded."}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setVersion((v) => v + 1)}
                                    className={`${secondaryClass} mt-4`}
                                >
                                    <RefreshCwIcon
                                        size={14}
                                        aria-hidden="true"
                                    />
                                    Try again
                                </button>
                            </div>
                        ) : (
                            <>
                                <AccountSection
                                    hidden={active !== "account"}
                                    settings={settings}
                                />
                                <PasswordSection
                                    hidden={active !== "security"}
                                />
                                <NotificationsSection
                                    hidden={active !== "notifications"}
                                    settings={settings}
                                    onSaved={(notifications) =>
                                        setSettings((current) =>
                                            current
                                                ? { ...current, notifications }
                                                : current,
                                        )
                                    }
                                />
                                <AppearanceSection
                                    hidden={active !== "appearance"}
                                />
                                {settings.isAllocat && (
                                    <PrivacySection
                                        hidden={active !== "privacy"}
                                        settings={settings}
                                        onSaved={(isProfileVisible) =>
                                            setSettings((current) =>
                                                current
                                                    ? {
                                                          ...current,
                                                          isProfileVisible,
                                                      }
                                                    : current,
                                            )
                                        }
                                    />
                                )}
                                {!settings.isAllocat &&
                                    active === "privacy" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSearchParams({
                                                    section: "account",
                                                })
                                            }
                                            className={secondaryClass}
                                        >
                                            Go to account settings
                                        </button>
                                    )}
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

function Section({
    title,
    description,
    hidden,
    children,
}: {
    title: string;
    description: string;
    hidden: boolean;
    children: ReactNode;
}) {
    return (
        <section
            hidden={hidden}
            aria-label={title}
            className="rounded-xl border border-border/45 bg-card p-5 sm:p-7 dark:border-border/30"
        >
            <h2 className="text-lg font-medium tracking-[-0.02em]">{title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                {description}
            </p>
            <div className="mt-6">{children}</div>
        </section>
    );
}

function InlineMessage({
    children,
    error = false,
}: {
    children: ReactNode;
    error?: boolean;
}) {
    return children ? (
        <p
            role={error ? "alert" : "status"}
            className={`mt-4 text-sm leading-6 ${error ? "text-destructive" : "text-muted-foreground"}`}
        >
            {children}
        </p>
    ) : null;
}

function AccountSection({
    hidden,
    settings,
}: {
    hidden: boolean;
    settings: AccountSettings;
}) {
    const [editing, setEditing] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [sentTo, setSentTo] = useState("");
    const [cooldownUntil, setCooldownUntil] = useState(0);
    const [now, setNow] = useState(Date.now);
    const guard = useRef(false);
    const cooldown = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
    useEffect(() => {
        if (!cooldownUntil) return;
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, [cooldownUntil]);
    // Clear sensitive fields when moving to another section; drafts stay local.
    useEffect(() => {
        if (hidden) setPassword("");
    }, [hidden]);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (guard.current || cooldown > 0) return;
        guard.current = true;
        setBusy(true);
        setError("");
        setSentTo("");
        try {
            await api.post("/account/settings/email", {
                newEmail: newEmail.trim(),
                currentPassword: password,
            });
            setSentTo(newEmail.trim());
            setPassword("");
            setEditing(false);
            setNow(Date.now());
            setCooldownUntil(Date.now() + 60_000);
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "The confirmation email could not be sent. Your current email has not changed.",
                ),
            );
        } finally {
            guard.current = false;
            setBusy(false);
        }
    }
    return (
        <Section
            hidden={hidden}
            title="Account"
            description="Your sign-in details and account information."
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="text-sm font-medium">Email address</h3>
                    <p className="mt-1.5 break-all text-sm text-muted-foreground">
                        {settings.email}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShieldCheckIcon size={13} aria-hidden="true" />
                        {settings.emailConfirmed ? "Verified" : "Not verified"}
                    </p>
                </div>
                {!editing && (
                    <button
                        type="button"
                        disabled={cooldown > 0}
                        onClick={() => {
                            setEditing(true);
                            setError("");
                        }}
                        className={secondaryClass}
                    >
                        {cooldown > 0
                            ? `Try again in ${cooldown}s`
                            : "Change email"}
                    </button>
                )}
            </div>
            {editing && (
                <form
                    onSubmit={(event) => void submit(event)}
                    className="mt-5 max-w-md"
                >
                    <fieldset disabled={busy} className="space-y-4">
                        <div>
                            <label
                                htmlFor="new-email"
                                className="mb-2 block text-sm font-medium"
                            >
                                New email address
                            </label>
                            <input
                                id="new-email"
                                type="email"
                                autoComplete="email"
                                required
                                maxLength={254}
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                className={inputClass}
                                autoFocus
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="email-current-password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Current password
                            </label>
                            <input
                                id="email-current-password"
                                type="password"
                                autoComplete="current-password"
                                required
                                maxLength={128}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <p className="text-sm leading-6 text-muted-foreground">
                            We’ll send a confirmation link to your new address.
                            Keep using your current email until you confirm.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <button type="submit" className={actionClass}>
                                {busy && <BusyIcon />}Send confirmation
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditing(false);
                                    setPassword("");
                                    setError("");
                                }}
                                className={`${quietAction} !text-sm`}
                            >
                                Cancel
                            </button>
                        </div>
                    </fieldset>
                </form>
            )}
            <InlineMessage error>{error}</InlineMessage>
            <InlineMessage>
                {sentTo && (
                    <>
                        Confirmation sent to{" "}
                        <strong className="break-all font-medium text-foreground">
                            {sentTo}
                        </strong>
                        . Open the link while signed in to this account.
                    </>
                )}
            </InlineMessage>
            <div className="mt-7 border-t border-border/30 pt-5">
                <h3 className="text-sm font-medium">Your profile</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Update your name, photo and personal details in your
                    profile.
                </p>
                <Link to="/profile" className={`${secondaryClass} mt-3`}>
                    Edit profile
                </Link>
            </div>
        </Section>
    );
}

function PasswordSection({ hidden }: { hidden: boolean }) {
    const [current, setCurrent] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const guard = useRef(false);
    useEffect(() => {
        if (hidden) {
            setCurrent("");
            setPassword("");
            setConfirm("");
            setShow(false);
        }
    }, [hidden]);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (guard.current) return;
        setError("");
        setSuccess("");
        if (password !== confirm) {
            setError("The new passwords do not match.");
            return;
        }
        if (password === current) {
            setError("Choose a password different from your current password.");
            return;
        }
        guard.current = true;
        setBusy(true);
        try {
            await api.post("/account/settings/password", {
                currentPassword: current,
                newPassword: password,
            });
            setCurrent("");
            setPassword("");
            setConfirm("");
            setShow(false);
            setSuccess("Your password has been changed.");
            toast.success("Password changed.");
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "Your password could not be changed. Please try again.",
                ),
            );
        } finally {
            guard.current = false;
            setBusy(false);
        }
    }
    return (
        <Section
            hidden={hidden}
            title="Security"
            description="Keep your account protected with a strong password."
        >
            <form onSubmit={(event) => void submit(event)} className="max-w-md">
                <fieldset disabled={busy} className="space-y-4">
                    <div>
                        <label
                            htmlFor="current-password"
                            className="mb-2 block text-sm font-medium"
                        >
                            Current password
                        </label>
                        <input
                            id="current-password"
                            type={show ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            maxLength={128}
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="new-password"
                            className="mb-2 block text-sm font-medium"
                        >
                            New password
                        </label>
                        <input
                            id="new-password"
                            type={show ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            minLength={8}
                            maxLength={128}
                            pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"
                            title="Use at least 8 characters, including uppercase and lowercase letters and a number."
                            aria-describedby="password-help"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={inputClass}
                        />
                        <p
                            id="password-help"
                            className="mt-2 text-xs leading-5 text-muted-foreground"
                        >
                            At least 8 characters, including uppercase and
                            lowercase letters and a number.
                        </p>
                    </div>
                    <div>
                        <label
                            htmlFor="confirm-password"
                            className="mb-2 block text-sm font-medium"
                        >
                            Confirm new password
                        </label>
                        <input
                            id="confirm-password"
                            type={show ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            minLength={8}
                            maxLength={128}
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                    <label className="flex min-h-9 w-fit items-center gap-2 text-sm text-muted-foreground">
                        <input
                            type="checkbox"
                            checked={show}
                            onChange={(e) => setShow(e.target.checked)}
                            className="accent-brand-secondary-highlight"
                        />
                        Show passwords
                    </label>
                    <button type="submit" className={actionClass}>
                        {busy && <BusyIcon />}Change password
                    </button>
                </fieldset>
                <InlineMessage error>{error}</InlineMessage>
                <InlineMessage>{success}</InlineMessage>
            </form>
            <Link
                to="/forgot-password"
                className={`${quietAction} mt-4 !text-sm`}
            >
                Forgot your current password?
            </Link>
        </Section>
    );
}

function NotificationsSection({
    hidden,
    settings,
    onSaved,
}: {
    hidden: boolean;
    settings: AccountSettings;
    onSaved: (value: NotificationPreferences) => void;
}) {
    const [draft, setDraft] = useState(settings.notifications);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const guard = useRef(false);
    const dirty = (
        Object.keys(draft) as (keyof NotificationPreferences)[]
    ).some((key) => draft[key] !== settings.notifications[key]);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (guard.current || !dirty) return;
        guard.current = true;
        setBusy(true);
        setError("");
        try {
            const saved = await saveNotificationPreferences(draft);
            onSaved(saved);
            setDraft(saved);
            toast.success("Email preferences saved.");
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "Your email preferences could not be saved.",
                ),
            );
        } finally {
            guard.current = false;
            setBusy(false);
        }
    }
    const choices: {
        key: keyof NotificationPreferences;
        title: string;
        description: string;
        show: boolean;
    }[] = [
        {
            key: "emailProjectInvitations",
            title: "Project invitations",
            description: "When a client invites you to join a project.",
            show: settings.isAllocat,
        },
        {
            key: "emailInvitationResponses",
            title: "Invitation responses",
            description:
                "When an Allocat accepts or declines an invitation you sent.",
            show: true,
        },
        {
            key: "emailProjectChanges",
            title: "Project changes",
            description:
                "When a project you joined is cancelled or an Allocat leaves your project.",
            show: true,
        },
    ];
    return (
        <Section
            hidden={hidden}
            title="Notifications"
            description="Choose which project updates arrive by email."
        >
            <form onSubmit={(event) => void submit(event)}>
                <fieldset disabled={busy} className="divide-y divide-border/25">
                    <legend className="sr-only">
                        Project email preferences
                    </legend>
                    {choices
                        .filter((choice) => choice.show)
                        .map(({ key, title, description }) => (
                            <PreferenceRow
                                key={key}
                                id={key}
                                title={title}
                                description={description}
                                checked={draft[key]}
                                onChange={(value) =>
                                    setDraft((current) => ({
                                        ...current,
                                        [key]: value,
                                    }))
                                }
                                disabled={busy}
                            />
                        ))}
                </fieldset>
                <div className="mt-6 rounded-lg bg-surface-2 p-4 text-sm leading-6 text-muted-foreground">
                    <p className="flex items-center gap-2 font-medium text-foreground">
                        <MailIcon size={15} aria-hidden="true" />
                        Account emails stay on
                    </p>
                    <p className="mt-1">
                        Verification, password recovery and security emails are
                        always enabled. These preferences do not affect your
                        in-app notifications.
                    </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                        type="submit"
                        disabled={busy || !dirty}
                        className={actionClass}
                    >
                        {busy && <BusyIcon />}Save changes
                    </button>
                    {dirty && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                setDraft(settings.notifications);
                                setError("");
                            }}
                            className={`${quietAction} !text-sm`}
                        >
                            Discard changes
                        </button>
                    )}
                </div>
                <InlineMessage error>{error}</InlineMessage>
            </form>
        </Section>
    );
}

function AppearanceSection({ hidden }: { hidden: boolean }) {
    const { preference, setTheme } = useAppTheme();
    const [draft, setDraft] = useState<ThemePreference>(preference);
    useEffect(() => {
        setDraft(preference);
    }, [preference]);
    return (
        <Section
            hidden={hidden}
            title="Appearance"
            description="Choose how Allocatr looks on this browser."
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    setTheme(draft);
                    toast.success("Appearance saved for this browser.");
                }}
            >
                <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <legend className="sr-only">Colour theme</legend>
                    {(
                        [
                            { value: "light", label: "Light", icon: SunIcon },
                            { value: "dark", label: "Dark", icon: MoonIcon },
                            {
                                value: "system",
                                label: "System",
                                icon: MonitorIcon,
                            },
                        ] as const
                    ).map(({ value, label, icon: Icon }) => (
                        <label
                            key={value}
                            className={`relative flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40 ${draft === value ? "border-brand-secondary-highlight bg-card dark:border-secondary" : "border-border/30 bg-card hover:bg-surface-2"}`}
                        >
                            <input
                                type="radio"
                                name="theme"
                                value={value}
                                checked={draft === value}
                                onChange={() => setDraft(value)}
                                className="sr-only"
                            />
                            <Icon size={18} aria-hidden="true" />
                            <span>{label}</span>
                            {draft === value && (
                                <CheckIcon
                                    size={14}
                                    aria-hidden="true"
                                    className="ml-auto text-brand-secondary-highlight dark:text-secondary"
                                />
                            )}
                        </label>
                    ))}
                </fieldset>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    System follows your device’s light or dark appearance
                    automatically.
                </p>
                <button
                    type="submit"
                    disabled={draft === preference}
                    className={`${actionClass} mt-6`}
                >
                    Save changes
                </button>
            </form>
        </Section>
    );
}

function PrivacySection({
    hidden,
    settings,
    onSaved,
}: {
    hidden: boolean;
    settings: AccountSettings;
    onSaved: (value: boolean) => void;
}) {
    const [visible, setVisible] = useState(settings.isProfileVisible === true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const guard = useRef(false);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (guard.current) return;
        guard.current = true;
        setBusy(true);
        setError("");
        try {
            await api.patch("/allocats/profiles/me/visibility", {
                isVisible: visible,
            });
            onSaved(visible);
            toast.success("Profile visibility saved.");
        } catch (cause) {
            setError(
                settingsError(
                    cause,
                    "Your profile visibility could not be saved.",
                ),
            );
        } finally {
            guard.current = false;
            setBusy(false);
        }
    }
    return (
        <Section
            hidden={hidden}
            title="Privacy"
            description="Control whether clients can discover your Allocat profile."
        >
            {settings.isProfileVisible === null ? (
                <p className="text-sm leading-6 text-muted-foreground">
                    Create your Allocat profile to manage its visibility.
                </p>
            ) : (
                <form onSubmit={(event) => void submit(event)}>
                    <PreferenceRow
                        id="profile-visible"
                        title="Public Allocat profile"
                        description="Show your professional profile in the directory and allow people to open its public link."
                        checked={visible}
                        onChange={setVisible}
                        disabled={busy}
                    />
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        When hidden, your profile is removed from discovery and
                        its public link is unavailable. You keep access to
                        projects you have already joined.
                    </p>
                    <button
                        type="submit"
                        disabled={busy || visible === settings.isProfileVisible}
                        className={`${actionClass} mt-6`}
                    >
                        {busy && <BusyIcon />}Save changes
                    </button>
                    <InlineMessage error>{error}</InlineMessage>
                </form>
            )}
        </Section>
    );
}

function PreferenceRow({
    id,
    title,
    description,
    checked,
    onChange,
    disabled,
}: {
    id: string;
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    disabled: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-5 py-4 first:pt-0">
            <div className="min-w-0">
                <label
                    htmlFor={id}
                    className="cursor-pointer text-sm font-medium"
                >
                    {title}
                </label>
                <p
                    id={`${id}-description`}
                    className="mt-1 text-sm leading-6 text-muted-foreground"
                >
                    {description}
                </p>
            </div>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onChange}
                disabled={disabled}
                aria-describedby={`${id}-description`}
                className="data-[state=checked]:bg-brand-secondary-highlight dark:data-[state=checked]:bg-secondary"
            />
        </div>
    );
}
