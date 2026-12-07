import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowRightIcon,
    BriefcaseBusinessIcon,
    ClipboardCheckIcon,
    CompassIcon,
    EyeIcon,
    FileTextIcon,
    HeartHandshakeIcon,
    LayoutDashboardIcon,
    ListTodoIcon,
    MessageSquareIcon,
    SearchIcon,
    SendIcon,
    ShieldCheckIcon,
    SparklesIcon,
    TargetIcon,
    UsersIcon,
    WrenchIcon,
    ZapIcon,
    type LucideIcon,
} from "lucide-react";
import computerPhone from "@/assets/computer-phone.svg";
import { useAuth } from "@/auth/useAuth";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const ABOUT_HERO_IMAGE =
    "https://images.pexels.com/photos/5691622/pexels-photo-5691622.jpeg";
type Tone = "primary" | "success" | "pending" | "neutral";

/* Use the same page width, type and button palette as the public site. */
const pageContainer = "mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 xl:px-10";
const sectionCopy =
    "mt-6 max-w-lg text-base leading-[1.8] text-muted-foreground";
const accent = "text-brand-secondary-highlight dark:text-brand-primary";
const actionBase = [
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-transparent px-6 py-3 text-sm font-medium no-underline",
    "transition-[background-color] duration-200 ease-out motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
].join(" ");
const primaryButton = [
    "[--about-action-bg:var(--brand-secondary-highlight)] [--about-action-fg:var(--primary-foreground)]",
    "dark:[--about-action-bg:var(--brand-primary)] dark:[--about-action-fg:var(--brand-charcoal)]",
    "bg-[var(--about-action-bg)] text-[color:var(--about-action-fg)]",
    "hover:bg-[color-mix(in_srgb,var(--about-action-bg)_95%,var(--background))]",
].join(" ");
const secondaryButton = [
    "[--about-ghost-bg:color-mix(in_srgb,var(--surface-3)_96%,var(--foreground))] dark:[--about-ghost-bg:var(--surface-2)]",
    "border-transparent bg-[var(--about-ghost-bg)] text-foreground",
    "hover:bg-[color-mix(in_srgb,var(--about-ghost-bg)_96%,var(--foreground))]",
].join(" ");

function toneIconClass(tone: Tone) {
    if (tone === "success") return "text-status-complete-foreground";
    if (tone === "pending") return "text-status-pending-foreground";
    return "text-muted-foreground";
}

/* =========================================================
   CONTENT
========================================================= */

const reasons: {
    number: string;
    title: string;
    description: string;
    icon: LucideIcon;
    tone: Tone;
}[] = [
    {
        number: "01",
        title: "Skills should be easier to find.",
        description:
            "People should be able to start with the work they need done and find professionals with the relevant experience.",
        icon: SearchIcon,
        tone: "primary",
    },
    {
        number: "02",
        title: "The match should lead somewhere.",
        description:
            "Finding the right person is only the beginning. Tasks, communication and progress still need a clear place to live.",
        icon: TargetIcon,
        tone: "primary",
    },
    {
        number: "03",
        title: "Every job deserves structure.",
        description:
            "Whether it is a repair, installation or bigger project, both sides benefit when expectations and responsibilities are clear.",
        icon: LayoutDashboardIcon,
        tone: "pending",
    },
];

const journey: {
    number: string;
    title: string;
    description: string;
    icon: LucideIcon;
    tone: Tone;
}[] = [
    {
        number: "01",
        title: "Create the project",
        description:
            "Start with the work, expected outcome, timing and the information professionals need.",
        icon: FileTextIcon,
        tone: "primary",
    },
    {
        number: "02",
        title: "Find the skills",
        description:
            "Discover Allocats whose experience and capabilities fit what the project requires.",
        icon: UsersIcon,
        tone: "primary",
    },
    {
        number: "03",
        title: "Move the work",
        description:
            "Allocats manage execution while tasks, deadlines, comments and progress stay visible.",
        icon: WrenchIcon,
        tone: "pending",
    },
    {
        number: "04",
        title: "Review the outcome",
        description:
            "When the work is ready, the client reviews the completed project and decides what happens next.",
        icon: ClipboardCheckIcon,
        tone: "success",
    },
];

const values: {
    title: string;
    description: string;
    icon: LucideIcon;
    tone: Tone;
}[] = [
    {
        title: "Clarity",
        description:
            "The brief, responsibilities, tasks and progress should be easy for everyone involved to understand.",
        icon: CompassIcon,
        tone: "primary",
    },
    {
        title: "Trust",
        description:
            "Clients need useful context before choosing someone, and skilled professionals deserve a clear way to show what they can do.",
        icon: ShieldCheckIcon,
        tone: "success",
    },
    {
        title: "Momentum",
        description:
            "Good tools should reduce friction and help work move forward instead of creating more administration.",
        icon: ZapIcon,
        tone: "pending",
    },
    {
        title: "Respect",
        description:
            "The person commissioning the work and the person delivering it both need clear responsibilities and a professional working relationship.",
        icon: HeartHandshakeIcon,
        tone: "primary",
    },
];

function AboutPage() {
    const { user } = useAuth();
    const postProjectHref = user ? "/projects/new" : "/register";
    const allocatHref = user?.isAllocat ? "/projects" : "/become-an-allocat";
    const allocatLabel = user?.isAllocat
        ? "View projects"
        : "Become an Allocat";

    return (
        <div className="min-w-0 bg-background text-foreground antialiased [font-family:var(--font-primary,inherit)]">
            <a
                href="#about-main"
                className="fixed left-4 top-4 z-[200] -translate-y-[200%] rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
                Skip to content
            </a>
            <SiteHeader />
            <main
                id="about-main"
                tabIndex={-1}
                className="min-w-0 scroll-mt-20 focus:outline-none"
            >
                <HeroSection postProjectHref={postProjectHref} />
                <WhySection />
                <AllocatSection />
                <RolesSection />
                <JourneySection />
                <ValuesSection />
                <FinalCta
                    allocatHref={allocatHref}
                    allocatLabel={allocatLabel}
                />
            </main>
            <SiteFooter />
        </div>
    );
}

/* =========================================================
   HERO
========================================================= */

function HeroSection({ postProjectHref }: { postProjectHref: string }) {
    return (
        <section
            aria-labelledby="about-heading"
            className="flex min-h-[calc(100svh-4rem)] items-center bg-background py-14 sm:py-20 lg:py-16"
        >
            <div
                className={`${pageContainer} grid min-w-0 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14`}
            >
                <Reveal>
                    <SectionEyebrow>About Allocatr</SectionEyebrow>
                    <h1
                        id="about-heading"
                        className="mt-6 max-w-[13ch] text-[clamp(2.75rem,5.4vw,4.6rem)] font-medium leading-[1.05] tracking-[-0.06em]"
                    >
                        Skilled work should be easier to{" "}
                        <HeadlineAccent>make happen.</HeadlineAccent>
                    </h1>
                    <p className="mt-6 max-w-lg text-base leading-[1.8] text-muted-foreground">
                        Allocatr helps people find the skills a job needs, bring
                        the right professionals into the project and keep the
                        work moving in one shared workspace.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap">
                        <ActionLink to="/discover">
                            Find an Allocat
                            <ArrowRightIcon size={16} aria-hidden="true" />
                        </ActionLink>
                        <ActionLink to={postProjectHref} secondary>
                            Start a project
                        </ActionLink>
                    </div>
                </Reveal>
                <Reveal delay={0.08}>
                    <div className="overflow-hidden rounded-xl border border-border/40 bg-surface-2 dark:border-border/50">
                        <img
                            src={ABOUT_HERO_IMAGE}
                            alt="Skilled professional carrying out trade work"
                            width={1200}
                            height={900}
                            fetchPriority="high"
                            decoding="async"
                            className="aspect-[4/3] h-auto w-full object-cover"
                        />
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* =========================================================
   WHY ALLOCATR EXISTS
========================================================= */

function WhySection() {
    return (
        <section
            aria-labelledby="why-heading"
            className="bg-surface-1 py-20 sm:py-24 lg:py-28"
        >
            <div
                className={`${pageContainer} grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14`}
            >
                <Reveal>
                    <SectionEyebrow>Why Allocatr exists</SectionEyebrow>
                    <SectionTitle id="why-heading">
                        Finding someone should not feel like{" "}
                        <HeadlineAccent>guesswork.</HeadlineAccent>
                    </SectionTitle>
                    <p className={sectionCopy}>
                        People often know exactly what they need done but still
                        struggle to find the right person. At the same time,
                        capable professionals can struggle to reach the people
                        who need their skills.
                    </p>
                    <p className="mt-4 max-w-lg text-base leading-[1.8] text-muted-foreground">
                        Allocatr is designed to make that connection clearer and
                        give the work somewhere structured to go once the match
                        has been made.
                    </p>
                </Reveal>
                <ol className="min-w-0 space-y-7 lg:pt-1">
                    {reasons.map((reason, index) => {
                        const Icon = reason.icon;
                        return (
                            <li key={reason.number}>
                                <Reveal
                                    delay={index * 0.04}
                                    className="grid min-w-0 grid-cols-[24px_minmax(0,1fr)] gap-4 sm:gap-5"
                                >
                                    <Icon
                                        size={22}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                        className={`mt-1 ${accent}`}
                                    />
                                    <div className="min-w-0">
                                        <span className="text-xs font-medium tabular-nums text-muted-foreground">
                                            {reason.number}
                                        </span>
                                        <h3 className="mt-2 text-lg font-medium leading-snug tracking-[-0.025em] sm:text-xl">
                                            {reason.title}
                                        </h3>
                                        <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
                                            {reason.description}
                                        </p>
                                    </div>
                                </Reveal>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}

/* =========================================================
   WHAT IS AN ALLOCAT
========================================================= */

function AllocatSection() {
    return (
        <section
            aria-labelledby="allocat-heading"
            className="dark bg-background py-20 text-foreground [color-scheme:dark] sm:py-24 lg:py-28"
        >
            <div
                className={`${pageContainer} grid items-start gap-10 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-16`}
            >
                <Reveal>
                    <SparklesIcon
                        size={32}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="text-brand-primary"
                    />
                    <div className="mt-6">
                        <SectionEyebrow>What is an Allocat?</SectionEyebrow>
                    </div>
                </Reveal>
                <Reveal delay={0.05}>
                    <h2
                        id="allocat-heading"
                        className="max-w-3xl text-[clamp(2.125rem,3.7vw,3.25rem)] font-medium leading-[1.14] tracking-[-0.05em]"
                    >
                        A skilled professional who takes responsibility for{" "}
                        <HeadlineAccent>getting the work done.</HeadlineAccent>
                    </h2>
                    <p className="mt-6 max-w-2xl text-base leading-[1.8] text-muted-foreground">
                        Allocats bring practical experience into projects that
                        need it. They are not simply names in a directory. Once
                        part of a project, they take responsibility for
                        executing the work and moving the tasks through to
                        completion.
                    </p>
                    <div className="mt-8">
                        <ActionLink to="/discover">
                            Explore Allocats
                            <ArrowRightIcon size={16} aria-hidden="true" />
                        </ActionLink>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* =========================================================
   SHARED PROJECT, CLEAR ROLES
========================================================= */

function RolesSection() {
    return (
        <section
            aria-labelledby="roles-heading"
            className="bg-surface-1 py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="mx-auto max-w-3xl text-center">
                    <SectionEyebrow center>One workspace</SectionEyebrow>
                    <SectionTitle id="roles-heading" center>
                        Two clear roles.
                        <br />
                        <HeadlineAccent>One shared project.</HeadlineAccent>
                    </SectionTitle>
                    <p className="mx-auto mt-6 max-w-2xl text-base leading-[1.8] text-muted-foreground">
                        Both sides can understand what is happening without
                        competing for control of the same work.
                    </p>
                </div>
                <div className="mt-12 grid min-w-0 items-center gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
                    <Reveal className="min-w-0">
                        <img
                            src={computerPhone}
                            alt="Allocatr shared project workspace"
                            loading="lazy"
                            decoding="async"
                            className="block h-auto w-full object-contain"
                        />
                    </Reveal>
                    <div className="grid min-w-0 gap-5">
                        <RoleSummary
                            eyebrow="For clients"
                            title="You own the outcome."
                            description="Clients create the project, choose who they work with, follow progress, comment and make the final decision on completion."
                            icon={UsersIcon}
                            points={[
                                {
                                    label: "See the project and its progress",
                                    icon: EyeIcon,
                                },
                                {
                                    label: "Comment and clarify requirements",
                                    icon: MessageSquareIcon,
                                },
                                {
                                    label: "Review the finished outcome",
                                    icon: ClipboardCheckIcon,
                                },
                            ]}
                        />
                        <RoleSummary
                            eyebrow="For Allocats"
                            title="You own the execution."
                            description="Allocats manage the operational work, move tasks through the project and submit the finished project for client review."
                            icon={BriefcaseBusinessIcon}
                            points={[
                                {
                                    label: "Manage the project task board",
                                    icon: ListTodoIcon,
                                },
                                {
                                    label: "Update and complete work",
                                    icon: WrenchIcon,
                                },
                                {
                                    label: "Submit completed work for review",
                                    icon: SendIcon,
                                },
                            ]}
                        />
                    </div>
                </div>
                <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-7 text-muted-foreground">
                    The same project stays visible to both sides while the
                    controls change according to each person’s responsibility.
                </p>
            </div>
        </section>
    );
}

function RoleSummary({
    eyebrow,
    title,
    description,
    icon: Icon,
    points,
}: {
    eyebrow: string;
    title: string;
    description: string;
    icon: LucideIcon;
    points: { label: string; icon: LucideIcon }[];
}) {
    return (
        <Reveal>
            <article className="min-w-0 rounded-xl bg-background p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        {eyebrow}
                    </p>
                    <Icon
                        size={21}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className={accent}
                    />
                </div>
                <h3 className="mt-3 text-[1.375rem] font-medium leading-snug tracking-[-0.035em]">
                    {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {description}
                </p>
                <ul className="mt-5 space-y-3">
                    {points.map(({ label, icon: PointIcon }) => (
                        <li
                            key={label}
                            className="grid grid-cols-[18px_minmax(0,1fr)] items-start gap-3"
                        >
                            <PointIcon
                                size={18}
                                strokeWidth={1.6}
                                aria-hidden="true"
                                className="mt-1 text-muted-foreground"
                            />
                            <span className="text-sm leading-6 text-foreground/85">
                                {label}
                            </span>
                        </li>
                    ))}
                </ul>
            </article>
        </Reveal>
    );
}

/* =========================================================
   JOURNEY
========================================================= */

function JourneySection() {
    return (
        <section
            aria-labelledby="journey-heading"
            className="bg-background py-20 sm:py-24 lg:py-28"
        >
            <div
                className={`${pageContainer} grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14`}
            >
                <div className="lg:sticky lg:top-28">
                    <SectionEyebrow>How the work moves</SectionEyebrow>
                    <SectionTitle id="journey-heading">
                        From the first brief to{" "}
                        <HeadlineAccent>final review.</HeadlineAccent>
                    </SectionTitle>
                    <p className={sectionCopy}>
                        Allocatr gives the working relationship a clear path
                        without making the platform more complicated than the
                        job itself.
                    </p>
                </div>
                <ol aria-label="The project journey" className="min-w-0">
                    {journey.map((step, index) => (
                        <JourneyStep
                            key={step.number}
                            step={step}
                            index={index}
                        />
                    ))}
                </ol>
            </div>
        </section>
    );
}

function JourneyStep({
    step,
    index,
}: {
    step: (typeof journey)[number];
    index: number;
}) {
    const Icon = step.icon;
    return (
        <li className="relative pb-6 last:pb-0 sm:pb-7">
            {index < journey.length - 1 && (
                <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-[21px] top-12 w-px bg-border"
                />
            )}
            <span
                aria-hidden="true"
                className="absolute left-12 top-[21px] h-px w-3 bg-border sm:w-5"
            />
            <Reveal
                delay={index * 0.025}
                className="relative grid min-w-0 grid-cols-[44px_minmax(0,1fr)] gap-5 sm:gap-7"
            >
                <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 items-center justify-center rounded-lg bg-surface-2 ${toneIconClass(step.tone)}`}
                >
                    <Icon size={18} strokeWidth={1.6} />
                </span>
                <div className="min-w-0 rounded-xl border border-border/80 bg-surface-1 p-5 sm:p-6 dark:border-border">
                    <p className="text-[0.6875rem] font-medium uppercase leading-5 tracking-[0.12em] tabular-nums text-muted-foreground">
                        {step.number}
                    </p>
                    <h3 className="mt-2.5 text-lg font-medium leading-snug tracking-[-0.025em] sm:text-xl">
                        {step.title}
                    </h3>
                    <p className="mt-2.5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-[0.9375rem]">
                        {step.description}
                    </p>
                </div>
            </Reveal>
        </li>
    );
}

/* =========================================================
   VALUES
========================================================= */

function ValuesSection() {
    return (
        <section
            aria-labelledby="values-heading"
            className="bg-surface-1 py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <SectionEyebrow>What guides us</SectionEyebrow>
                <SectionTitle id="values-heading">
                    Simple principles for{" "}
                    <HeadlineAccent>better work.</HeadlineAccent>
                </SectionTitle>
                <div className="mt-10 grid min-w-0 gap-x-8 gap-y-9 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
                    {values.map((value, index) => {
                        const Icon = value.icon;
                        return (
                            <Reveal key={value.title} delay={index * 0.04}>
                                <article className="min-w-0">
                                    <Icon
                                        size={25}
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                        className={accent}
                                    />
                                    <h3 className="mt-5 text-xl font-medium tracking-[-0.025em]">
                                        {value.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                        {value.description}
                                    </p>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/* =========================================================
   FINAL CTA
========================================================= */

function FinalCta({
    allocatHref,
    allocatLabel,
}: {
    allocatHref: string;
    allocatLabel: string;
}) {
    return (
        <section
            aria-labelledby="start-heading"
            className="bg-background py-20 sm:py-24 lg:py-28"
        >
            <Reveal
                className={`${pageContainer} grid items-start gap-6 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-16`}
            >
                <div>
                    <SectionEyebrow>Built for both sides</SectionEyebrow>
                </div>
                <div>
                    <h2
                        id="start-heading"
                        className="max-w-3xl text-[clamp(2.125rem,3.7vw,3.25rem)] font-medium leading-[1.14] tracking-[-0.05em]"
                    >
                        Need the skill?
                        <br />
                        Or <HeadlineAccent>have the skill?</HeadlineAccent>
                    </h2>
                    <p className="mt-6 max-w-2xl text-base leading-[1.8] text-muted-foreground">
                        Allocatr gives both sides a clearer place to connect and
                        move meaningful work forward.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <ActionLink to="/discover">
                            Find an Allocat
                            <ArrowRightIcon size={16} aria-hidden="true" />
                        </ActionLink>
                        <ActionLink to={allocatHref} secondary>
                            {allocatLabel}
                        </ActionLink>
                    </div>
                </div>
            </Reveal>
        </section>
    );
}

/* =========================================================
   SHARED ELEMENTS
========================================================= */

function Reveal({
    children,
    delay = 0,
    className = "",
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    const reduceMotion = useReducedMotion();
    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
                duration: reduceMotion ? 0 : 0.45,
                delay: reduceMotion ? 0 : delay,
                ease: "easeOut",
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function SectionEyebrow({
    children,
    center = false,
}: {
    children: ReactNode;
    center?: boolean;
}) {
    return (
        <p
            className={`flex items-center gap-3 text-xs font-medium uppercase leading-5 tracking-[0.14em] text-muted-foreground ${center ? "justify-center" : ""}`}
        >
            <span
                aria-hidden="true"
                className="h-px w-6 shrink-0 bg-brand-secondary-highlight dark:bg-brand-primary"
            />
            {children}
        </p>
    );
}

function SectionTitle({
    children,
    id,
    center = false,
}: {
    children: ReactNode;
    id: string;
    center?: boolean;
}) {
    return (
        <h2
            id={id}
            className={`mt-5 max-w-3xl text-[clamp(2.125rem,3.7vw,3.25rem)] font-medium leading-[1.14] tracking-[-0.05em] ${center ? "mx-auto" : ""}`}
        >
            {children}
        </h2>
    );
}

function HeadlineAccent({ children }: { children: ReactNode }) {
    return (
        <em className="font-normal italic text-brand-secondary-highlight [font-family:Georgia,serif] dark:text-brand-primary">
            {children}
        </em>
    );
}

function ActionLink({
    to,
    children,
    secondary = false,
}: {
    to: string;
    children: ReactNode;
    secondary?: boolean;
}) {
    return (
        <Link
            to={to}
            className={`${actionBase} ${secondary ? secondaryButton : primaryButton}`}
        >
            {children}
        </Link>
    );
}

export default AboutPage;
