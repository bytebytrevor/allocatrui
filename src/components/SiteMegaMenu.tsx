import { NavigationMenu } from "radix-ui";
import { Link, useLocation } from "react-router-dom";
import { ArrowRightIcon, ChevronDownIcon, PawPrintIcon, UsersIcon, type LucideIcon } from "lucide-react";

export type SiteMenuLink = {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
    comingSoon?: boolean;
};

type Props = {
    platform: SiteMenuLink[];
    solutions: SiteMenuLink[];
    resources: SiteMenuLink[];
    value: string;
    onValueChange: (value: string) => void;
    container: string;
};

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30";
const accent = "text-brand-secondary-highlight dark:text-secondary";

/** A shared viewport keeps each menu aligned with the full header, rather than its trigger. */
export default function SiteMegaMenu({ platform, solutions, resources, value, onValueChange, container }: Props) {
    const groups = [
        {
            key: "platform",
            label: "Platform",
            title: "From project brief to final approval",
            description: "Keep the people, tasks and decisions behind your project connected.",
            items: platform,
            columns: "grid-cols-2 xl:grid-cols-4",
        },
        {
            key: "solutions",
            label: "Solutions",
            title: "Find your way to work",
            description: "Bring the right skills into your project, or put your expertise to work.",
            items: solutions,
            columns: "grid-cols-3",
        },
        {
            key: "resources",
            label: "Resources",
            title: "Guidance at every step",
            description: "Get started, find an answer and learn how to work confidently with Allocatr.",
            items: resources,
            columns: "grid-cols-3",
        },
    ];

    return (
        <NavigationMenu.Root
            aria-label="Primary navigation"
            value={value}
            onValueChange={onValueChange}
            delayDuration={150}
            skipDelayDuration={300}
            className="hidden shrink-0 lg:ml-4 lg:mr-auto lg:block xl:ml-8"
        >
            <NavigationMenu.List className="flex list-none items-center gap-0.5 xl:gap-1">
                {groups.map((group) => (
                    <NavigationMenu.Item key={group.key} value={group.key}>
                        <NavigationMenu.Trigger
                            data-site-nav-trigger={group.key}
                            className={`group relative inline-flex h-9 items-center gap-1.5 rounded-lg bg-transparent px-3 text-[0.8125rem] font-medium text-foreground/85 transition-colors duration-200 hover:bg-surface-3 hover:text-foreground data-[state=open]:text-brand-secondary-highlight dark:data-[state=open]:text-secondary after:absolute after:inset-x-3 after:bottom-1 after:h-px after:rounded-full data-[state=open]:after:bg-brand-secondary-highlight dark:data-[state=open]:after:bg-secondary motion-reduce:transition-none ${focus}`}
                        >
                            {group.label}
                            <ChevronDownIcon size={13} strokeWidth={1.8} aria-hidden="true" className="text-current transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                        </NavigationMenu.Trigger>
                        <NavigationMenu.Content className="w-full">
                            <div className={`mx-auto w-full ${container}`}>
                                <div className="flex items-center justify-between gap-10 border-b border-border/50 py-7">
                                    <div className="min-w-0">
                                        <h2 className="text-xl font-medium leading-snug tracking-[-0.025em]">{group.title}</h2>
                                        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{group.description}</p>
                                    </div>
                                    <NavigationMenu.Link asChild>
                                        <Link to="/discover" className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg border border-brand-secondary-highlight/35 px-4 text-xs font-medium transition-colors duration-200 hover:bg-surface-3 dark:border-secondary/30 motion-reduce:transition-none ${accent} ${focus}`}>
                                            <UsersIcon size={16} strokeWidth={1.8} aria-hidden="true" className="text-current" />
                                            Discover Allocats
                                            <ArrowRightIcon size={14} aria-hidden="true" className="text-current" />
                                        </Link>
                                    </NavigationMenu.Link>
                                </div>
                                <ul className={`grid list-none gap-x-4 gap-y-2 py-5 ${group.columns}`}>
                                    {group.items.map((item) => <li key={item.href} className="min-w-0"><MegaMenuLink item={item} /></li>)}
                                </ul>
                                <div className="flex items-center justify-between gap-8 border-t border-border/50 py-4">
                                    <NavigationMenu.Link asChild>
                                        <Link to="/about" className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors duration-200 hover:bg-surface-3 motion-reduce:transition-none ${focus}`}>
                                            Why Allocatr?
                                            <ArrowRightIcon size={14} aria-hidden="true" className={accent} />
                                        </Link>
                                    </NavigationMenu.Link>
                                    <span className="flex items-center gap-2 text-xs text-muted-foreground"><PawPrintIcon size={14} aria-hidden="true" className={accent} />Work, properly allocated</span>
                                </div>
                            </div>
                        </NavigationMenu.Content>
                    </NavigationMenu.Item>
                ))}
                <NavigationMenu.Item className="hidden xl:block">
                    <NavigationMenu.Link asChild>
                        <Link to="/about" className={`inline-flex h-9 items-center rounded-lg px-3 text-[0.8125rem] font-medium text-foreground/85 transition-colors duration-200 hover:bg-surface-3 hover:text-foreground motion-reduce:transition-none ${focus}`}>Why Allocatr?</Link>
                    </NavigationMenu.Link>
                </NavigationMenu.Item>
            </NavigationMenu.List>
            <NavigationMenu.Viewport className="absolute inset-x-0 top-full z-[130] max-h-[calc(100svh-4rem)] overflow-y-auto border-y border-border/50 bg-popover text-popover-foreground shadow-[0_18px_35px_-24px_color-mix(in_srgb,var(--brand-charcoal)_40%,transparent)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-150 motion-reduce:animate-none" />
        </NavigationMenu.Root>
    );
}

function MegaMenuLink({ item }: { item: SiteMenuLink }) {
    const { pathname } = useLocation();
    const Icon = item.icon;
    const active = pathname === item.href;

    return (
        <NavigationMenu.Link asChild active={active}>
            <Link to={item.href} className={`group flex h-full min-h-32 items-start gap-3.5 rounded-lg p-4 text-foreground transition-colors duration-200 hover:bg-surface-3 focus-visible:bg-surface-3 motion-reduce:transition-none ${active ? "bg-surface-2" : "bg-transparent"} ${focus}`}>
                <Icon size={21} strokeWidth={1.8} aria-hidden="true" className={`mt-0.5 shrink-0 ${accent}`} />
                <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-medium leading-6 group-hover:text-brand-secondary-highlight group-hover:underline group-hover:decoration-brand-secondary-highlight/40 group-hover:underline-offset-4 dark:group-hover:text-secondary dark:group-hover:decoration-secondary/40">{item.title}</span>
                        {item.comingSoon && <span className="text-[10px] font-normal text-muted-foreground">Coming soon</span>}
                    </span>
                    <span className="mt-2 block text-[0.8125rem] leading-6 text-muted-foreground">{item.description}</span>
                </span>
            </Link>
        </NavigationMenu.Link>
    );
}
