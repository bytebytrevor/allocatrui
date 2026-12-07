import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowRightIcon,
    BookOpenIcon,
    BriefcaseBusinessIcon,
    ChevronDownIcon,
    CircleHelpIcon,
    ClipboardCheckIcon,
    FolderOpenIcon,
    LayoutDashboardIcon,
    LifeBuoyIcon,
    LockKeyholeIcon,
    LogOutIcon,
    SearchIcon,
    RocketIcon,
    SettingsIcon,
    ShieldCheckIcon,
    SparklesIcon,
    User2Icon,
    UserCircleIcon,
    UsersIcon,
    MenuIcon,
    XIcon,
    LogInIcon,
} from "lucide-react";
import allocatrLogoLight from "@/assets/allocatr-neg-light.svg";
import allocatrLogoDark from "@/assets/allocatr-dark-02.svg";
import allocatrIcon from "@/assets/icon-variant-01.svg";
import { useAuth } from "@/auth/useAuth";
import SiteMegaMenu, { type SiteMenuLink } from "@/components/SiteMegaMenu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
type AccountUser = {
    fullName?: string;
    email?: string;
    avatarUrl?: string | null;
    isAllocat?: boolean;
};
type MenuLink = SiteMenuLink;
type AccountMenuProps = {
    user: AccountUser;
    initials: string;
    loggingOut: boolean;
    onProjects: () => void;
    onProfile: () => void;
    onSettings: () => void;
    onLogout: () => void;
};
type SiteHeaderProps = {
    /** Auto uses the fixed dark navigation on / and the app theme elsewhere. */
    appearance?: "auto" | "landing";
};
const platformLinks: MenuLink[] = [
    {
        title: "How Allocatr works",
        description:
            "See how work moves from project brief through execution and final approval.",
        href: "/how-it-works",
        icon: BookOpenIcon,
    },
    {
        title: "Project workspace",
        description:
            "Keep tasks, people, communication and project progress connected.",
        href: "/platform/workspace",
        icon: LayoutDashboardIcon,
    },
    {
        title: "Project management",
        description:
            "Structure the work, track delivery and keep responsibilities clear.",
        href: "/platform/project-management",
        icon: FolderOpenIcon,
    },
    {
        title: "Review & approval",
        description:
            "Move completed work through submission, review and client confirmation.",
        href: "/platform/review-and-approval",
        icon: ClipboardCheckIcon,
    },
];
const solutionLinks: MenuLink[] = [
    {
        title: "For clients",
        description:
            "Find the right capability and manage work from brief to completion.",
        href: "/for-clients",
        icon: UsersIcon,
    },
    {
        title: "For Allocats",
        description:
            "Build your professional presence and deliver work through Allocatr.",
        href: "/become-an-allocat",
        icon: BriefcaseBusinessIcon,
    },
    {
        title: "Allocatr Pro",
        description:
            "For larger, multidisciplinary work and AI-assisted team building.",
        href: "/pro",
        icon: SparklesIcon,
        comingSoon: true,
    },
];
const resourceLinks: MenuLink[] = [
    {
        title: "Help Centre",
        description: "Guidance for using Allocatr and managing your account.",
        href: "/help",
        icon: LifeBuoyIcon,
    },
    {
        title: "FAQs",
        description:
            "Answers to common questions about projects, accounts and Allocats.",
        href: "/faq",
        icon: CircleHelpIcon,
    },
    {
        title: "Getting started",
        description: "A practical introduction for new clients and Allocats.",
        href: "/getting-started",
        icon: RocketIcon,
    },
    {
        title: "Trust & verification",
        description:
            "Learn how profiles, identity information and verification work.",
        href: "/trust",
        icon: ShieldCheckIcon,
    },
    {
        title: "Safety",
        description:
            "Guidance for working responsibly and protecting your information.",
        href: "/safety",
        icon: LockKeyholeIcon,
    },
];
// Keep the landing header and its portalled menus on the existing dark theme.
// Other routes continue to inherit the application's current theme.
const HeaderThemeContext = createContext(false);
const actionBase =
    "inline-flex items-center justify-center gap-2 rounded-lg border text-xs font-medium shadow-none transition-[background-color,border-color,color] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
// Desktop controls stay compact; mobile controls retain their larger touch area.
const desktopActionBase =
    "inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs font-medium shadow-none transition-[background-color,border-color,color] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const desktopSecondary =
    "border-transparent bg-surface-2 text-foreground hover:bg-[color-mix(in_srgb,var(--surface-2)_92%,var(--foreground))] focus-visible:ring-ring/30";
// Only the solid background changes on hover. Text stays fully opaque.
const primaryAction =
    "border-transparent bg-[var(--nav-action-bg)] text-[color:var(--nav-action-fg)]! hover:bg-[color-mix(in_srgb,var(--nav-action-bg)_90%,var(--background))] focus:bg-[color-mix(in_srgb,var(--nav-action-bg)_90%,var(--background))] data-[highlighted]:bg-[color-mix(in_srgb,var(--nav-action-bg)_90%,var(--background))] focus-visible:ring-ring/40 [&_svg]:!text-inherit";
const landingPrimary =
    `${primaryAction} [--nav-action-bg:var(--brand-primary)] [--nav-action-fg:var(--brand-charcoal)]`;
const autoPrimary =
    `${primaryAction} [--nav-action-bg:var(--brand-secondary-highlight)] [--nav-action-fg:var(--primary-foreground)] dark:[--nav-action-bg:var(--secondary)] dark:[--nav-action-fg:var(--secondary-foreground)]`;
const ghostAction =
    "border-transparent bg-transparent text-muted-foreground hover:bg-surface-3 hover:text-foreground focus-visible:ring-ring/30";
const itemStyle =
    "min-h-11 gap-3 rounded-lg px-3 py-2.5 text-xs text-foreground transition-colors duration-200 ease-out focus:bg-surface-3 focus:text-foreground data-[highlighted]:bg-surface-3 motion-reduce:transition-none";
const dropdownSurface =
    "z-[150] rounded-xl border border-border/60 bg-popover text-popover-foreground shadow-[0_18px_55px_-18px_color-mix(in_srgb,var(--brand-charcoal)_35%,transparent)] origin-[var(--radix-dropdown-menu-content-transform-origin)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 data-[side=bottom]:slide-in-from-top-0 data-[side=top]:slide-in-from-bottom-0 data-[side=left]:slide-in-from-right-0 data-[side=right]:slide-in-from-left-0 duration-150 motion-reduce:animate-none";
function useNavAppearance() {
    const landing = useContext(HeaderThemeContext);
    return {
        landing,
        portalClassName: `${landing ? "dark " : ""}[font-family:var(--font-primary,inherit)]`,
        accent: landing
            ? "text-brand-primary"
            : "text-brand-secondary-highlight dark:text-secondary",
        menuIcon: landing ? "text-brand-primary" : "text-brand-secondary-highlight dark:text-secondary",
    };
}
function getInitials(name?: string) {
    return name?.trim()
        ? name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part.charAt(0).toUpperCase())
              .join("")
        : "U";
}
export default function SiteHeader({ appearance = "auto" }: SiteHeaderProps) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const landing = appearance === "landing" || location.pathname === "/";
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeMenu, setActiveMenu] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const searchTriggerRef = useRef<HTMLButtonElement>(null);
    const floatingSearchRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();
    const [query, setQuery] = useState(() =>
        location.pathname === "/discover"
            ? (new URLSearchParams(location.search).get("search") ?? "")
            : "",
    );
    const initials = useMemo(
        () => getInitials(user?.fullName),
        [user?.fullName],
    );
    const filteredSolutionLinks = useMemo(
        () =>
            user?.isAllocat
                ? solutionLinks.filter(
                      (item) => item.href !== "/become-an-allocat",
                  )
                : solutionLinks,
        [user?.isAllocat],
    );
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 12);
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    useEffect(() => {
        setActiveMenu("");
        setMobileMenuOpen(false);
        setSearchOpen(false);
        if (location.pathname === "/discover") {
            setQuery(new URLSearchParams(location.search).get("search") ?? "");
        }
    }, [location.pathname, location.search]);
    useEffect(() => {
        const smallBoundary = window.matchMedia("(min-width: 640px)");
        const desktopBoundary = window.matchMedia("(min-width: 1024px)");
        function updateLayout() {
            setSearchOpen(false);
            setMobileMenuOpen(false);
            setActiveMenu("");
        }
        updateLayout();
        smallBoundary.addEventListener("change", updateLayout);
        desktopBoundary.addEventListener("change", updateLayout);
        return () => {
            smallBoundary.removeEventListener("change", updateLayout);
            desktopBoundary.removeEventListener("change", updateLayout);
        };
    }, []);
    useEffect(() => {
        if (!searchOpen) return;
        function dismiss(event: PointerEvent) {
            const target = event.target;
            if (!(target instanceof Node)) return;
            if (
                !floatingSearchRef.current?.contains(target) &&
                !searchTriggerRef.current?.contains(target)
            ) {
                setSearchOpen(false);
            }
        }
        function escape(event: KeyboardEvent) {
            if (event.key !== "Escape") return;
            setSearchOpen(false);
            searchTriggerRef.current?.focus();
        }
        function dismissOnFocus(event: FocusEvent) {
            const target = event.target;
            if (!(target instanceof Node)) return;
            if (
                !floatingSearchRef.current?.contains(target) &&
                !searchTriggerRef.current?.contains(target)
            )
                setSearchOpen(false);
        }
        document.addEventListener("focusin", dismissOnFocus);
        document.addEventListener("pointerdown", dismiss);
        document.addEventListener("keydown", escape);
        return () => {
            document.removeEventListener("focusin", dismissOnFocus);
            document.removeEventListener("pointerdown", dismiss);
            document.removeEventListener("keydown", escape);
        };
    }, [searchOpen]);
    const goTo = (href: string) => {
        setActiveMenu("");
        setMobileMenuOpen(false);
        setSearchOpen(false);
        navigate(href);
    };
    const postProjectHref = user ? "/projects/new" : "/register";
    async function handleLogout() {
        if (loggingOut) return;
        setLoggingOut(true);
        setMobileMenuOpen(false);
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoggingOut(false);
        }
    }
    const cta = `${desktopActionBase} ${landing ? landingPrimary : autoPrimary}`;
    const container = landing
        ? "max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14"
        : "max-w-7xl px-4 sm:px-6 md:px-8 xl:px-10";
    const accountActions = {
        initials,
        loggingOut,
        onProjects: () => goTo("/projects"),
        onProfile: () =>
            goTo(user?.isAllocat ? "/allocats/profile" : "/profile"),
        onSettings: () => goTo("/settings"),
        onLogout: () => void handleLogout(),
    };
    return (
        <HeaderThemeContext.Provider value={landing}>
            {/* This component reserves its own fixed-header space on every route. */}
            <div aria-hidden="true" className="h-16 w-full" />
            <header
                className={`${landing ? "dark " : ""}[font-family:var(--font-primary,inherit)] fixed inset-x-0 top-0 z-[120] border-b bg-background text-foreground transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none ${isScrolled ? "border-border/65 shadow-[0_4px_20px_-12px_color-mix(in_srgb,var(--brand-charcoal)_30%,transparent)]" : "border-transparent"}`}
            >
                <div
                    className={`mx-auto flex h-16 w-full items-center justify-between gap-3 lg:gap-4 ${container}`}
                >
                    <Link
                        to="/"
                        aria-label="Allocatr home"
                        className="group flex h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                    >
                        {landing ? (
                            <img
                                src={allocatrLogoLight}
                                alt="Allocatr"
                                className="h-[23px] w-auto object-contain group-hover:opacity-80 sm:h-[25px]"
                            />
                        ) : (
                            <>
                                <img
                                    src={allocatrIcon}
                                    alt=""
                                    className="h-7 w-7 object-contain sm:hidden"
                                />
                                <img
                                    src={allocatrLogoDark}
                                    alt="Allocatr"
                                    className="hidden h-[25px] w-auto object-contain group-hover:opacity-80 sm:block dark:sm:hidden"
                                />
                                <img
                                    src={allocatrLogoLight}
                                    alt="Allocatr"
                                    className="hidden h-[25px] w-auto object-contain group-hover:opacity-80 dark:sm:block"
                                />
                            </>
                        )}
                    </Link>
                    <SiteMegaMenu
                        platform={platformLinks}
                        solutions={filteredSolutionLinks}
                        resources={resourceLinks}
                        value={activeMenu}
                        container={container}
                        onValueChange={(value) => {
                            setActiveMenu(value);
                            if (value) setSearchOpen(false);
                        }}
                    />
                    <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:gap-3">
                        <button
                            ref={searchTriggerRef}
                            type="button"
                            aria-label={searchOpen ? "Close search" : "Open search"}
                            aria-expanded={searchOpen}
                            aria-controls={searchOpen ? "nav-search-panel" : undefined}
                            onClick={() => {
                                setMobileMenuOpen(false);
                                setActiveMenu("");
                                setSearchOpen((value) => !value);
                            }}
                            className={`${actionBase} ${ghostAction} h-11 w-11 lg:h-9 lg:w-9`}
                        >
                            {searchOpen ? <XIcon size={19} aria-hidden="true" /> : <SearchIcon size={19} aria-hidden="true" />}
                        </button>
                        <span aria-hidden="true" className="hidden h-5 w-px bg-border/50 lg:block" />
                        <div className="hidden min-w-0 items-center justify-end gap-2 lg:flex lg:shrink-0">
                            {!user && (
                                <Link
                                    to="/login"
                                    className={`${desktopActionBase} ${desktopSecondary}`}
                                >
                                    Sign in
                                </Link>
                            )}
                            <Link
                                to={postProjectHref}
                                aria-label="Post a project"
                                className={cta}
                            >
                                <span>Post a project</span>
                            </Link>
                            {user && (
                                <AccountMenu user={user} {...accountActions} />
                            )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
                            <MobileMenu
                                user={user}
                                links={filteredSolutionLinks}
                                postProjectHref={postProjectHref}
                                open={mobileMenuOpen}
                                onOpenChange={(open) => {
                                    setMobileMenuOpen(open);
                                    if (open) setSearchOpen(false);
                                }}
                                {...accountActions}
                            />
                        </div>
                    </div>
                </div>
                <AnimatePresence initial={false}>
                    {searchOpen && (
                        <motion.div
                            key="nav-search"
                            ref={floatingSearchRef}
                            id="nav-search-panel"
                            role="region"
                            aria-label="Search Allocats"
                            className="absolute inset-x-0 top-full z-[140] border-y border-border/50 bg-popover text-popover-foreground shadow-[0_18px_35px_-24px_color-mix(in_srgb,var(--brand-charcoal)_40%,transparent)]"
                            initial={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
                            transition={{ duration: reducedMotion ? 0 : 0.15 }}
                        >
                            <div className={`mx-auto w-full py-5 sm:py-6 ${container}`}>
                                <NavSearch
                                    query={query}
                                    onQueryChange={setQuery}
                                    autoFocus
                                    onSubmitted={() => {
                                        setSearchOpen(false);
                                        searchTriggerRef.current?.focus();
                                    }}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>
        </HeaderThemeContext.Provider>
    );
}
function MobileMenu({
    user,
    links,
    postProjectHref,
    open,
    onOpenChange,
    initials,
    loggingOut,
    onProjects,
    onProfile,
    onSettings,
    onLogout,
}: {
    user?: AccountUser | null;
    links: MenuLink[];
    postProjectHref: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
} & Omit<AccountMenuProps, "user">) {
    const { portalClassName, landing } = useNavAppearance();
    return (
        <DropdownMenu modal={false} open={open} onOpenChange={onOpenChange}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={open ? "Close navigation" : "Open navigation"}
                    className={`${actionBase} ${ghostAction} h-11 w-11`}
                >
                    {open ? (
                        <XIcon size={21} aria-hidden="true" />
                    ) : (
                        <MenuIcon size={21} aria-hidden="true" />
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={12}
                collisionPadding={16}
                className={`${portalClassName} ${dropdownSurface} w-[380px] max-w-[calc(100vw-32px)] max-h-[min(80dvh,var(--radix-dropdown-menu-content-available-height))] overscroll-contain overflow-y-auto p-3 lg:hidden`}
            >
                <DropdownMenuItem asChild className="rounded-lg p-0">
                    <Link
                        to={postProjectHref}
                        className={`${actionBase} ${landing ? landingPrimary : autoPrimary} mb-2 min-h-11 w-full`}
                    >
                        <BriefcaseBusinessIcon
                            size={15}
                            aria-hidden="true"
                            className="text-inherit"
                        />
                        Post a project
                    </Link>
                </DropdownMenuItem>
                {!user ? (
                    <DropdownMenuItem asChild className={itemStyle}>
                        <Link to="/login">
                            <LogInIcon size={15} />
                            Sign in
                        </Link>
                    </DropdownMenuItem>
                ) : (
                    <>
                        <DropdownMenuLabel className="flex items-center gap-3 px-3 py-3 font-normal">
                            <UserAvatar
                                user={user}
                                initials={initials}
                                size="h-9 w-9"
                            />
                            <span className="min-w-0">
                                <span className="block truncate text-xs font-medium">
                                    {user.fullName || "Account"}
                                </span>
                                {user.email && (
                                    <span className="block truncate text-[11px] text-muted-foreground">
                                        {user.email}
                                    </span>
                                )}
                            </span>
                        </DropdownMenuLabel>
                        <DropdownMenuItem
                            onSelect={onProjects}
                            className={itemStyle}
                        >
                            <FolderOpenIcon size={14} />
                            Projects
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={onProfile}
                            className={itemStyle}
                        >
                            <User2Icon size={14} />
                            {user.isAllocat ? "Allocat profile" : "Profile"}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={onSettings}
                            className={itemStyle}
                        >
                            <SettingsIcon size={14} />
                            Settings
                        </DropdownMenuItem>
                    </>
                )}
                <DropdownMenuSeparator className="bg-border/60" />
                <DropdownMenuItem asChild className={itemStyle}>
                    <Link to="/discover">
                        <UsersIcon size={15} />
                        Discover Allocats
                    </Link>
                </DropdownMenuItem>
                {[
                    ["Platform", platformLinks],
                    ["Solutions", links],
                    ["Resources", resourceLinks],
                ].map(([label, items]) => (
                    <DropdownMenuGroup key={String(label)}>
                        <DropdownMenuLabel className="px-3 pb-1 pt-4 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                            {String(label)}
                        </DropdownMenuLabel>
                        {(items as MenuLink[]).map((item) => (
                            <EnterpriseMenuItem
                                key={item.href}
                                item={item}
                                compact
                            />
                        ))}
                    </DropdownMenuGroup>
                ))}
                <DropdownMenuSeparator className="bg-border/60" />
                <DropdownMenuItem asChild className={itemStyle}>
                    <Link to="/about">
                        Why Allocatr?
                        <ArrowRightIcon size={13} />
                    </Link>
                </DropdownMenuItem>
                {user && (
                    <DropdownMenuItem
                        disabled={loggingOut}
                        onSelect={(event) => {
                            event.preventDefault();
                            onLogout();
                        }}
                        className="min-h-11 gap-3 rounded-lg px-3 py-3 text-xs text-muted-foreground focus:bg-surface-3 focus:text-status-overdue-foreground [&_svg]:text-current"
                    >
                        <LogOutIcon size={14} className="text-current" />
                        {loggingOut ? "Signing out…" : "Log out"}
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
function NavSearch({
    query,
    onQueryChange,
    autoFocus = false,
    onSubmitted,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    autoFocus?: boolean;
    onSubmitted?: () => void;
}) {
    const navigate = useNavigate();
    const { accent, landing } = useNavAppearance();
    const inputRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (autoFocus) inputRef.current?.focus({ preventScroll: true });
    }, [autoFocus]);
    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const params = new URLSearchParams();
        const term = query.trim().replace(/\s+/g, " ");
        if (term) params.set("search", term);
        navigate({
            pathname: "/discover",
            search: params.size ? `?${params.toString()}` : "",
        });
        onSubmitted?.();
    }
    return (
        <form
            action="/discover"
            method="get"
            role="search"
            aria-label="Find Allocats"
            onSubmit={submitSearch}
            className="flex h-14 w-full min-w-0 items-center gap-2 rounded-lg border border-border/60 bg-surface-2 pl-4 pr-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-ring/45 focus-within:ring-2 focus-within:ring-ring/10 motion-reduce:transition-none"
        >
            <SearchIcon
                size={19}
                strokeWidth={1.7}
                aria-hidden="true"
                className={`shrink-0 ${accent}`}
            />
            <input
                ref={inputRef}
                name="search"
                type="search"
                aria-label="Search skills or categories"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search skills or categories"
                className="h-full min-w-0 flex-1 border-0 bg-transparent pl-1 pr-1 text-base text-foreground outline-none placeholder:text-muted-foreground/75 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
                <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                        onQueryChange("");
                        inputRef.current?.focus();
                    }}
                    className={`${actionBase} ${ghostAction} h-11 w-9 shrink-0`}
                >
                    <XIcon size={14} aria-hidden="true" />
                </button>
            )}
            <button
                type="submit"
                aria-label="Find Allocats"
                className={`${actionBase} ${landing ? landingPrimary : autoPrimary} h-11 min-w-11 shrink-0 px-3 sm:px-4`}
            >
                <span className="hidden sm:inline">Search</span>
                <ArrowRightIcon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        </form>
    );
}
function EnterpriseMenuItem({
    item,
    compact = false,
}: {
    item: MenuLink;
    compact?: boolean;
}) {
    const Icon = item.icon;
    const { menuIcon } = useNavAppearance();
    const { pathname } = useLocation();
    const active = pathname === item.href;
    return (
        <DropdownMenuItem
            asChild
            className="rounded-lg p-0 focus:bg-surface-3"
        >
            <Link
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-11 items-start gap-2.5 rounded-lg border-l px-3 py-2.5 outline-none transition-colors duration-200 ease-out hover:bg-surface-3 focus:bg-surface-3 data-[highlighted]:bg-surface-3 motion-reduce:transition-none ${active ? "border-l-brand-secondary-highlight/50 bg-surface-2 dark:border-l-secondary/50" : "border-l-transparent"}`}
            >
                <span
                    aria-hidden="true"
                    className={`flex shrink-0 items-center justify-center ${compact ? "h-6 w-6" : "mt-0.5 h-8 w-8"}`}
                >
                    <Icon
                        size={compact ? 16 : 17}
                        strokeWidth={1.7}
                        className={menuIcon}
                    />
                </span>
                <span className="min-w-0 flex-1 self-center">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-xs font-medium leading-5 text-foreground">
                            {item.title}
                        </span>
                        {item.comingSoon && (
                            <span className="rounded border border-border/65 px-1.5 py-0.5 text-[8px] leading-3 text-muted-foreground">
                                Coming soon
                            </span>
                        )}
                    </span>
                    {!compact && (
                        <span className="mt-1 block text-[11px] leading-5 text-muted-foreground">
                            {item.description}
                        </span>
                    )}
                </span>
                <ArrowRightIcon
                    size={12}
                    aria-hidden="true"
                    className={`shrink-0 self-center text-muted-foreground transition-opacity duration-150 group-hover:opacity-100 group-data-[highlighted]:opacity-100 motion-reduce:transition-none ${active ? "opacity-100" : "opacity-0"}`}
                />
            </Link>
        </DropdownMenuItem>
    );
}
function UserAvatar({
    user,
    initials,
    size = "h-7 w-7",
}: {
    user: AccountUser;
    initials: string;
    size?: string;
}) {
    const { accent } = useNavAppearance();
    return (
        <Avatar className={`${size} shrink-0 border border-border/80`}>
            <AvatarImage
                src={user.avatarUrl ?? undefined}
                alt={
                    user.fullName
                        ? `${user.fullName}'s profile`
                        : "User profile"
                }
                className="object-cover"
            />
            <AvatarFallback
                className={`bg-surface-3 text-xs font-medium ${accent}`}
            >
                {user.fullName ? initials : <UserCircleIcon size={16} />}
            </AvatarFallback>
        </Avatar>
    );
}
function AccountMenu({
    user,
    initials,
    loggingOut,
    onProjects,
    onProfile,
    onSettings,
    onLogout,
}: AccountMenuProps) {
    const { portalClassName } = useNavAppearance();
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open account menu"
                    className="group flex h-8 items-center gap-2 rounded-md border border-transparent px-2 text-foreground transition-colors duration-200 ease-out hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 data-[state=open]:border-border/65 data-[state=open]:bg-surface-3 motion-reduce:transition-none"
                >
                    <UserAvatar user={user} initials={initials} />
                    <span className="hidden max-w-28 truncate text-xs font-medium xl:block">
                        {user.fullName || "Account"}
                    </span>
                    <ChevronDownIcon
                        size={11}
                        aria-hidden="true"
                        className="hidden text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180 motion-reduce:transition-none xl:block"
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={10}
                collisionPadding={16}
                className={`${portalClassName} ${dropdownSurface} w-72 max-w-[calc(100vw-32px)] p-2`}
            >
                <DropdownMenuLabel className="p-3 font-normal">
                    <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                            user={user}
                            initials={initials}
                            size="h-10 w-10"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                                {user.fullName || "Allocatr user"}
                            </p>
                            {user.email && (
                                <p className="mt-1 truncate text-[0.68rem] text-muted-foreground">
                                    {user.email}
                                </p>
                            )}
                            <p className="mt-1 text-[10px] text-muted-foreground">
                                {user.isAllocat
                                    ? "Allocat account"
                                    : "Client account"}
                            </p>
                        </div>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/60" />
                <DropdownMenuItem onSelect={onProjects} className={itemStyle}>
                    <FolderOpenIcon size={14} />
                    Projects
                </DropdownMenuItem>
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        onSelect={onProfile}
                        className={itemStyle}
                    >
                        <User2Icon size={14} />
                        {user.isAllocat ? "Allocat profile" : "Profile"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={onSettings}
                        className={itemStyle}
                    >
                        <SettingsIcon size={14} />
                        Settings
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="bg-border/60" />
                <DropdownMenuItem
                    disabled={loggingOut}
                    onSelect={(event) => {
                        event.preventDefault();
                        onLogout();
                    }}
                    className="min-h-11 gap-3 rounded-lg px-3 py-2.5 text-xs text-muted-foreground transition-colors duration-200 ease-out focus:bg-surface-3 focus:text-status-overdue-foreground [&_svg]:text-current motion-reduce:transition-none"
                >
                    <LogOutIcon size={14} className="text-current" />
                    {loggingOut ? "Logging out..." : "Log out"}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
