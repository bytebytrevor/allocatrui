import { useAppTheme } from "@/theme/useAppTheme";
import NotificationBell from "@/components/NotificationBell";
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowUpRightIcon,
    ChevronDownIcon,
    FolderOpenIcon,
    LogOutIcon,
    MoonIcon,
    SettingsIcon,
    SunIcon,
    User2Icon,
    UserCircleIcon,
} from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import AllocatrIconLogo from "@/components/AllocatrIconLogo";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
const focus =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/35";
const menuIcon = "text-muted-foreground";
const accountItem =
    "flex min-h-11 cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors duration-200 ease-out hover:bg-surface-3 focus:bg-surface-3 focus:text-foreground data-[highlighted]:bg-surface-3 data-[highlighted]:text-foreground motion-reduce:transition-none [&_svg]:shrink-0";
const quietAction = [
    "h-11 rounded-lg border border-transparent bg-transparent px-3 text-xs font-medium text-muted-foreground shadow-none lg:h-8",
    "transition-[background-color,color] duration-200 ease-out",
    "hover:bg-[color-mix(in_srgb,var(--surface-2)_92%,var(--foreground))] hover:text-foreground dark:hover:bg-[color-mix(in_srgb,var(--surface-2)_92%,var(--foreground))] dark:hover:text-foreground motion-reduce:transition-none",
    focus,
].join(" ");
const signInAction = [
    "ml-1 h-11 rounded-lg border border-transparent bg-[var(--nav-action-bg)] px-4 text-xs font-medium text-[color:var(--nav-action-fg)]! shadow-none lg:h-8 lg:px-3",
    "[--nav-action-bg:var(--brand-secondary-highlight)] [--nav-action-fg:var(--primary-foreground)] dark:[--nav-action-bg:var(--secondary)] dark:[--nav-action-fg:var(--secondary-foreground)]",
    "transition-[background-color,color] duration-200 ease-out hover:bg-[color-mix(in_srgb,var(--nav-action-bg)_90%,var(--background))] dark:hover:bg-[color-mix(in_srgb,var(--nav-action-bg)_90%,var(--background))] motion-reduce:transition-none",
    focus,
].join(" ");
const dropdownSurface =
    "[font-family:var(--font-primary,inherit)] z-[150] w-64 max-w-[calc(100vw_-_1.5rem)] rounded-xl border border-border/60 bg-popover p-1.5 text-popover-foreground shadow-[0_18px_55px_-18px_color-mix(in_srgb,var(--brand-charcoal)_35%,transparent)] data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 data-[side=bottom]:slide-in-from-top-0 data-[side=top]:slide-in-from-bottom-0 data-[side=left]:slide-in-from-right-0 data-[side=right]:slide-in-from-left-0 duration-150 motion-reduce:animate-none";

function getPageLabel(pathname: string): string {
    const path = pathname.replace(/\/+$/, "") || "/";
    const pages: Record<string, string> = {
        "/": "Home",
        "/projects": "Projects",
        "/projects/new": "New project",
        "/discover": "Discover Allocats",
        "/profile": "Profile",
        "/allocats/profile": "Allocat profile",
        "/allocats/profile/create": "Create Allocat profile",
        "/notifications": "Notifications",
        "/settings": "Settings",
        "/help": "Help & support",
    };
    if (pages[path]) return pages[path];
    if (/^\/projects\/[^/]+\/allocats\/find$/.test(path))
        return "Find Allocats";
    if (/^\/projects\/[^/]+(?:\/|$)/.test(path)) {
        const sections: Record<string, string> = {
            calendar: "Calendar",
            files: "Files",
            messaging: "Messaging",
            analytics: "Analytics",
            transactions: "Transactions",
        };
        return sections[path.split("/")[3]] ?? "Project workspace";
    }
    if (/^\/allocats\/[^/]+$/.test(path)) return "Allocat profile";
    return "Workspace";
}

/** Shared navigation for public profiles, discovery and project setup. */
export default function MinimalNavMenu() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const pageLabel = getPageLabel(pathname);
    const [loggingOut, setLoggingOut] = useState(false);
    const logoutBusy = useRef(false);
    const signedIn = Boolean(user?.userId);
    const { theme, setTheme } = useAppTheme();
    async function handleLogout() {
        if (!user?.userId || logoutBusy.current) return;
        logoutBusy.current = true;
        setLoggingOut(true);
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
            toast.error("You could not be signed out. Please try again.");
        } finally {
            logoutBusy.current = false;
            setLoggingOut(false);
        }
    }
    const initials = user?.fullName
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
    const accountAvatar = (compact = false) => (
        <Avatar
            className={`${compact ? "h-8 w-8 lg:h-6 lg:w-6" : "h-8 w-8"} shrink-0 border border-border/60`}
        >
            <AvatarImage
                src={user?.avatarUrl || undefined}
                alt={
                    user?.fullName
                        ? `${user.fullName}'s profile`
                        : "Your profile"
                }
                className="object-cover"
            />
            <AvatarFallback className="bg-surface-3 text-xs font-medium text-brand-secondary-highlight dark:text-secondary">
                {initials || <UserCircleIcon size={16} aria-hidden="true" />}
            </AvatarFallback>
        </Avatar>
    );
    return (
        <nav
            aria-label="Public navigation"
            className="[font-family:var(--font-primary,inherit)] flex h-16 min-w-0 items-center justify-between gap-3 bg-background"
        >
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                <Link
                    to={signedIn ? "/projects" : "/"}
                    aria-label={signedIn ? "Go to projects" : "Allocatr home"}
                    className={
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:h-8 lg:w-8 " +
                        focus
                    }
                >
                    <span className="flex h-6 w-6 items-center justify-center [&_img]:h-6 [&_img]:w-6 [&_img]:object-contain [&_svg]:h-6 [&_svg]:w-6">
                        <AllocatrIconLogo
                            theme={theme}
                            className="h-6 w-6 object-contain"
                        />
                    </span>
                </Link>
                <span
                    aria-hidden="true"
                    className="shrink-0 select-none text-sm font-light leading-none text-muted-foreground/35"
                >
                    /
                </span>
                <span
                    aria-current="page"
                    className="min-w-0 truncate text-xs font-medium text-foreground/75"
                >
                    {pageLabel}
                </span>
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                {signedIn && (
                    <Button
                        asChild
                        variant="ghost"
                        className={quietAction + " w-11 px-0 sm:w-auto sm:px-3"}
                    >
                        <Link
                            to="/projects"
                            aria-label="Projects"
                            title="Projects"
                        >
                            <FolderOpenIcon size={16} aria-hidden="true" />
                            <span className="hidden sm:inline">Projects</span>
                        </Link>
                    </Button>
                )}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                        setTheme((current) =>
                            current === "dark" ? "light" : "dark",
                        )
                    }
                    className={quietAction + " w-11 px-0 lg:w-8"}
                    aria-label={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                    title={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                >
                    {theme === "dark" ? (
                        <SunIcon size={16} aria-hidden="true" />
                    ) : (
                        <MoonIcon size={16} aria-hidden="true" />
                    )}
                </Button>
                {signedIn && <NotificationBell appearance="workspace" />}
                {signedIn && user && (
                    <>
                        <span className="mx-1 hidden h-5 w-px bg-border/70 sm:block" />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Open account menu"
                                    className={
                                        "group ml-0.5 flex h-11 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border border-transparent bg-transparent px-1.5 text-foreground transition-[background-color,color] duration-200 ease-out hover:bg-[color-mix(in_srgb,var(--surface-2)_92%,var(--foreground))] motion-reduce:transition-none lg:h-8 lg:gap-2 lg:px-2 " +
                                        focus
                                    }
                                >
                                    {accountAvatar(true)}
                                    <span className="hidden min-w-0 max-w-[132px] text-left lg:block">
                                        <span className="block truncate text-xs font-medium text-foreground/85">
                                            {user.fullName || "Your account"}
                                        </span>
                                    </span>
                                    <ChevronDownIcon
                                        size={13}
                                        aria-hidden="true"
                                        className="hidden shrink-0 text-muted-foreground/70 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none lg:block"
                                    />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                collisionPadding={12}
                                className={dropdownSurface}
                            >
                                <DropdownMenuLabel className="rounded-lg bg-surface-2 p-3 font-normal">
                                    <div className="flex min-w-0 items-center gap-3">
                                        {accountAvatar()}
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {user.fullName ||
                                                    "Your account"}
                                            </p>
                                            {user.email && (
                                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                                    {user.email}
                                                </p>
                                            )}
                                            {user.isAllocat && (
                                                <p className="mt-1 text-[11px] font-medium text-brand-secondary-highlight dark:text-secondary">
                                                    Allocat
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-border/60" />
                                <DropdownMenuItem
                                    onSelect={() =>
                                        navigate(
                                            user.isAllocat
                                                ? "/allocats/profile"
                                                : "/profile",
                                        )
                                    }
                                    className={accountItem}
                                >
                                    <User2Icon
                                        size={16}
                                        aria-hidden="true"
                                        className={menuIcon}
                                    />
                                    {user.isAllocat
                                        ? "Allocat profile"
                                        : "Profile"}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onSelect={() => navigate("/settings")}
                                    className={accountItem}
                                >
                                    <SettingsIcon
                                        size={16}
                                        aria-hidden="true"
                                        className={menuIcon}
                                    />
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-border/60" />
                                <DropdownMenuItem
                                    disabled={loggingOut}
                                    onSelect={(event) => {
                                        event.preventDefault();
                                        void handleLogout();
                                    }}
                                    className={
                                        accountItem +
                                        " text-muted-foreground hover:text-status-overdue-foreground focus:text-status-overdue-foreground data-[highlighted]:text-status-overdue-foreground"
                                    }
                                >
                                    <LogOutIcon
                                        size={16}
                                        aria-hidden="true"
                                        className="text-current"
                                    />
                                    {loggingOut ? "Signing out..." : "Sign out"}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </>
                )}
                {!signedIn && (
                    <Button asChild variant="default" className={signInAction}>
                        <Link to="/login">
                            Sign in
                            <ArrowUpRightIcon size={13} aria-hidden="true" />
                        </Link>
                    </Button>
                )}
            </div>
        </nav>
    );
}
