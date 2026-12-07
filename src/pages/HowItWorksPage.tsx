import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowRightLeftIcon,
    BriefcaseBusinessIcon,
    ChartNoAxesCombinedIcon,
    CheckCircle2Icon,
    ClipboardCheckIcon,
    EyeIcon,
    FileTextIcon,
    FolderOpenIcon,
    LayoutDashboardIcon,
    ListTodoIcon,
    MessageSquareIcon,
    SendIcon,
    ShieldCheckIcon,
    UsersIcon,
    WrenchIcon,
    type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import AllocatrVideoPlayer from "@/components/AllocatrVideoPlayer";

type PreviewClip = { url: string; poster: string };
// One temporary clip for every frame; replace individual training URLs below.
// Source: https://mixkit.co/free-stock-video/business-people-at-work-meeting-4809/
const placeholder: PreviewClip = {
    url: "https://assets.mixkit.co/videos/4809/4809-720.mp4",
    poster: "https://assets.mixkit.co/videos/4809/4809-thumb-720-0.jpg",
};
// Fill in the actual YouTube or direct video URLs here when ready.
const videos = { overview: "", workspace: "", completion: "" };
type StepTone = "primary" | "pending" | "success" | "neutral";

/* All colour values come from index.css. Shared components stay unchanged. */
const pageContainer = "mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 xl:px-10";
const sectionCopy =
    "mt-6 max-w-lg text-base leading-[1.8] text-muted-foreground";
const actionBase = [
    "inline-flex min-h-12 items-center justify-center rounded-lg border border-transparent px-6 py-3 text-sm font-medium no-underline",
    "transition-[background-color] duration-200 ease-out motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
].join(" ");
const primaryButton = [
    "[--how-action-bg:var(--brand-secondary-highlight)] [--how-action-fg:var(--primary-foreground)]",
    "dark:[--how-action-bg:var(--brand-primary)] dark:[--how-action-fg:var(--brand-charcoal)]",
    "bg-[var(--how-action-bg)] text-[color:var(--how-action-fg)]",
    "hover:bg-[color-mix(in_srgb,var(--how-action-bg)_95%,var(--background))]",
].join(" ");
// Keep the fill quiet but visible against this page's light and dark canvases.
const secondaryButton = [
    "[--how-ghost-bg:color-mix(in_srgb,var(--surface-3)_96%,var(--foreground))] dark:[--how-ghost-bg:var(--surface-2)]",
    "border-transparent bg-[var(--how-ghost-bg)] text-foreground",
    "hover:bg-[color-mix(in_srgb,var(--how-ghost-bg)_96%,var(--foreground))]",
].join(" ");

function toneIconClass(tone: StepTone) {
    if (tone === "success") return "text-status-complete-foreground";
    if (tone === "pending") return "text-status-pending-foreground";
    return "text-muted-foreground";
}

/* =========================================================
   CONTENT
========================================================= */

const processSteps: {
    number: string;
    label: string;
    title: string;
    description: string;
    icon: LucideIcon;
    tone: StepTone;
}[] = [
    {
        number: "01",
        label: "Create",
        title: "Define the project.",
        description:
            "Describe the work, expected outcome, schedule and skills the project needs before anybody is brought into it.",
        icon: FileTextIcon,
        tone: "primary",
    },
    {
        number: "02",
        label: "Allocate",
        title: "Bring in the right skill.",
        description:
            "Discover professionals whose experience matches the project and invite the right people into the shared workspace.",
        icon: UsersIcon,
        tone: "primary",
    },
    {
        number: "03",
        label: "Execute",
        title: "Move the work.",
        description:
            "Accepted Allocats manage operational tasks while progress remains visible to everybody involved in the project.",
        icon: WrenchIcon,
        tone: "pending",
    },
    {
        number: "04",
        label: "Submit",
        title: "Send the outcome for review.",
        description:
            "When the work is ready, the Allocat submits the project back to the client rather than closing it automatically.",
        icon: SendIcon,
        tone: "primary",
    },
    {
        number: "05",
        label: "Review",
        title: "Confirm completion.",
        description:
            "The client reviews the finished outcome and either confirms completion or returns the project for more work.",
        icon: ClipboardCheckIcon,
        tone: "success",
    },
];

const videoGuides = [
    {
        number: "01",
        title: "Creating a new project",
        description:
            "Create the project, describe the work and add the information needed to begin.",
        icon: FileTextIcon,
        url: "",
        preview: placeholder,
    },
    {
        number: "02",
        title: "Finding the right Allocat",
        description:
            "Explore skilled professionals and find people whose experience matches the project.",
        icon: UsersIcon,
        url: "",
        preview: placeholder,
    },
    {
        number: "03",
        title: "Using the Project Manager",
        description:
            "Understand project information, people, progress and the shared workspace.",
        icon: LayoutDashboardIcon,
        url: "",
        preview: placeholder,
    },
    {
        number: "04",
        title: "Working with the task board",
        description:
            "Create, update and move tasks while operational work is being carried out.",
        icon: ListTodoIcon,
        url: "",
        preview: placeholder,
    },
    {
        number: "05",
        title: "Comments and project updates",
        description:
            "Keep project questions, clarification and progress updates connected to the work.",
        icon: MessageSquareIcon,
        url: "",
        preview: placeholder,
    },
    {
        number: "06",
        title: "Submitting work for review",
        description:
            "Move completed work into the client's final review and confirmation process.",
        icon: SendIcon,
        url: "",
        preview: placeholder,
    },
];

type ResponsibilityAction = { label: string; icon: LucideIcon };

const clientActions: ResponsibilityAction[] = [
    { label: "Create and manage project information", icon: FileTextIcon },
    { label: "Invite and manage project relationships", icon: UsersIcon },
    {
        label: "See task status and overall progress",
        icon: ChartNoAxesCombinedIcon,
    },
    {
        label: "Open tasks and participate in discussion",
        icon: MessageSquareIcon,
    },
    { label: "Review submitted work", icon: EyeIcon },
    {
        label: "Confirm completion or request changes",
        icon: ClipboardCheckIcon,
    },
];

const allocatActions: ResponsibilityAction[] = [
    { label: "Enter accepted project workspaces", icon: FolderOpenIcon },
    { label: "Create and update project tasks", icon: ListTodoIcon },
    { label: "Move tasks through their workflow", icon: ArrowRightLeftIcon },
    { label: "Manage operational execution", icon: WrenchIcon },
    { label: "Respond to project comments", icon: MessageSquareIcon },
    { label: "Submit finished work for client review", icon: SendIcon },
];

const completionSteps: {
    number: string;
    title: string;
    description: string;
    icon: LucideIcon;
    tone: StepTone;
}[] = [
    {
        number: "01",
        title: "Tasks complete",
        description:
            "The required operational work reaches the end of the task board.",
        icon: CheckCircle2Icon,
        tone: "success",
    },
    {
        number: "02",
        title: "Submit for confirmation",
        description:
            "The Allocat sends the finished project back to the client.",
        icon: SendIcon,
        tone: "primary",
    },
    {
        number: "03",
        title: "Client review",
        description:
            "The client checks the finished outcome against the project requirements.",
        icon: EyeIcon,
        tone: "neutral",
    },
    {
        number: "04",
        title: "Confirm or return",
        description:
            "The client closes the project or sends it back for additional work.",
        icon: ClipboardCheckIcon,
        tone: "pending",
    },
];

/* =========================================================
   PAGE
========================================================= */

function HowItWorksPage() {
    const { user } = useAuth();
    const postProjectHref = user ? "/projects/new" : "/register";
    const allocatHref = user?.isAllocat ? "/projects" : "/become-an-allocat";
    const allocatLabel = user?.isAllocat ? "View my work" : "Become an Allocat";

    return (
        <div className="min-w-0 bg-background text-foreground antialiased [font-family:var(--font-primary,inherit)]">
            <a
                href="#how-it-works-main"
                className="fixed left-4 top-4 z-[200] -translate-y-[200%] rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
                Skip to content
            </a>
            <SiteHeader />
            <main
                id="how-it-works-main"
                tabIndex={-1}
                className="min-w-0 scroll-mt-20 focus:outline-none"
            >
                <HeroSection postProjectHref={postProjectHref} />
                <ProcessSection />
                <GuidesSection />
                <WorkspaceSection />
                <ResponsibilitiesSection />
                <CompletionSection />
                <FinalCta
                    postProjectHref={postProjectHref}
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
            aria-labelledby="how-heading"
            className="flex min-h-[calc(100svh-4rem)] items-center bg-background py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="grid min-w-0 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
                    <Reveal>
                        <SectionEyebrow>How Allocatr works</SectionEyebrow>
                        <h1
                            id="how-heading"
                            className="mt-6 max-w-[12ch] text-[clamp(3rem,8vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.065em] lg:text-[clamp(3.7rem,5.5vw,5.1rem)]"
                        >
                            From project brief to{" "}
                            <HeadlineAccent>final approval.</HeadlineAccent>
                        </h1>
                        <p className="mt-7 max-w-lg text-base leading-[1.8] text-muted-foreground">
                            Find the skills your project needs, bring the right
                            people into the work and keep everything connected
                            from creation through execution and completion.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap">
                            <ActionLink to={postProjectHref}>
                                Start a project
                            </ActionLink>
                            <ActionLink to="/discover" secondary>
                                Find an Allocat
                            </ActionLink>
                        </div>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <OverviewVideo />
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

function OverviewVideo() {
    return (
        <div className="min-w-0">
            <VideoFrame
                url={videos.overview}
                preview={placeholder}
                title="See the complete Allocatr workflow"
            />
            <div className="pt-5">
                <h2 className="text-xl font-medium tracking-[-0.035em]">
                    The complete workflow
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    From creating the project and finding Allocats to managing
                    work and confirming the finished outcome.
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   PROCESS
========================================================= */

function ProcessSection() {
    return (
        <section
            id="the-process"
            aria-labelledby="process-heading"
            className="scroll-mt-24 bg-surface-1 py-20 sm:py-24 lg:py-28"
        >
            <div
                className={`${pageContainer} grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14`}
            >
                <div className="lg:sticky lg:top-28">
                    <SectionEyebrow>The process</SectionEyebrow>
                    <h2
                        id="process-heading"
                        className="mt-5 max-w-lg text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.15] tracking-[-0.05em]"
                    >
                        One project.
                        <br />
                        <HeadlineAccent>One continuous path.</HeadlineAccent>
                    </h2>
                    <p className="mt-6 max-w-lg text-sm leading-7 text-muted-foreground sm:text-[0.9375rem]">
                        Finding the right person is one stage in a larger
                        workflow. Allocatr keeps the project structured from the
                        first brief to the final decision.
                    </p>
                </div>
                <ol aria-label="Project workflow" className="min-w-0">
                    {processSteps.map((step, index) => (
                        <ProcessStep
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

function ProcessStep({
    step,
    index,
}: {
    step: (typeof processSteps)[number];
    index: number;
}) {
    const Icon = step.icon;
    return (
        <li className="relative pb-6 last:pb-0 sm:pb-7">
            {index < processSteps.length - 1 && (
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
                    <p className="flex items-center gap-3 text-[0.6875rem] font-medium uppercase leading-5 tracking-[0.12em] text-muted-foreground">
                        <span className="tabular-nums">{step.number}</span>
                        <span>{step.label}</span>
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
   GUIDES
========================================================= */

function GuidesSection() {
    return (
        <section
            aria-labelledby="guides-heading"
            className="bg-background py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="grid items-end gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] lg:gap-20">
                    <div>
                        <SectionEyebrow>Quick video guides</SectionEyebrow>
                        <SectionTitle id="guides-heading">
                            Learn exactly what
                            <br />
                            <HeadlineAccent>you need.</HeadlineAccent>
                        </SectionTitle>
                    </div>
                    <div>
                        <p className="max-w-lg text-base leading-[1.8] text-muted-foreground">
                            Short walkthroughs for specific parts of the
                            platform, so you do not have to watch the complete
                            product overview every time.
                        </p>
                    </div>
                </div>
                <div className="mt-12 grid min-w-0 gap-x-7 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                    {videoGuides.map((guide, index) => (
                        <VideoGuideCard
                            key={guide.title}
                            guide={guide}
                            index={index}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

function VideoGuideCard({
    guide,
    index,
}: {
    guide: (typeof videoGuides)[number];
    index: number;
}) {
    return (
        <Reveal delay={index * 0.025} className="min-w-0">
            <article className="min-w-0">
                <VideoFrame
                    url={guide.url}
                    preview={guide.preview}
                    title={guide.title}
                    compact
                />
                <h3 className="mt-4 text-xl font-medium leading-snug tracking-[-0.035em]">
                    {guide.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {guide.description}
                </p>
            </article>
        </Reveal>
    );
}

/* =========================================================
   WORKSPACE
========================================================= */

function WorkspaceSection() {
    return (
        <section
            aria-labelledby="workspace-heading"
            className="dark bg-surface-1 py-20 text-foreground [color-scheme:dark] sm:py-24 lg:py-28"
        >
            <div
                className={`${pageContainer} grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16`}
            >
                <div>
                    <SectionEyebrow>Project workspace</SectionEyebrow>
                    <SectionTitle id="workspace-heading">
                        Everyone sees the work.
                        <br />
                        <HeadlineAccent>
                            Responsibilities stay clear.
                        </HeadlineAccent>
                    </SectionTitle>
                    <p className={sectionCopy}>
                        Clients stay close to the project without becoming a
                        second task manager. Allocats control execution while
                        progress remains visible.
                    </p>
                    <div className="mt-8 space-y-5">
                        <WorkspaceFact
                            icon={EyeIcon}
                            text="Clients can follow task status, deadlines and project progress."
                        />
                        <WorkspaceFact
                            icon={MessageSquareIcon}
                            text="Questions and updates remain connected to the project."
                        />
                        <WorkspaceFact
                            icon={ListTodoIcon}
                            text="Allocats manage operational work through the task board."
                        />
                    </div>
                </div>
                <Reveal>
                    <div className="min-w-0">
                        <VideoFrame
                            url={videos.workspace}
                            preview={placeholder}
                            title="Watch a project move through the workspace"
                        />
                        <div className="pt-5">
                            <h3 className="text-xl font-medium leading-snug tracking-[-0.035em]">
                                Watch a project move through the workspace
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                See how tasks, people, comments and progress
                                remain connected during execution.
                            </p>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function WorkspaceFact({
    icon: Icon,
    text,
}: {
    icon: LucideIcon;
    text: string;
}) {
    return (
        <div className="flex items-start gap-3.5">
            <Icon
                size={18}
                strokeWidth={1.6}
                aria-hidden="true"
                className="mt-1.5 shrink-0 text-muted-foreground"
            />
            <p className="text-base leading-[1.8] text-muted-foreground">
                {text}
            </p>
        </div>
    );
}

/* =========================================================
   RESPONSIBILITIES
========================================================= */

function ResponsibilitiesSection() {
    return (
        <section
            aria-labelledby="roles-heading"
            className="py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="mx-auto max-w-3xl text-center">
                    <SectionEyebrow center>
                        Clear responsibilities
                    </SectionEyebrow>
                    <SectionTitle id="roles-heading" center>
                        Same project.
                        <br />
                        <HeadlineAccent>Different controls.</HeadlineAccent>
                    </SectionTitle>
                    <p className={`${sectionCopy} mx-auto max-w-2xl`}>
                        Both sides work from the same project, while permissions
                        and operational controls follow each person's role.
                    </p>
                </div>
                <div className="mt-10 grid min-w-0 gap-6 sm:mt-12 md:grid-cols-2 md:gap-x-6 md:gap-y-0">
                    <ResponsibilityPanel
                        eyebrow="Client"
                        title="Own the outcome."
                        description="Create the project, manage the relationship and make the final decision when finished work is submitted."
                        icon={UsersIcon}
                        actions={clientActions}
                    />
                    <ResponsibilityPanel
                        eyebrow="Allocat"
                        title="Own the execution."
                        description="Manage operational work and move the project through its task workflow."
                        icon={BriefcaseBusinessIcon}
                        actions={allocatActions}
                    />
                </div>
                <div className="mt-5 flex max-w-3xl items-start gap-3">
                    <ShieldCheckIcon
                        size={18}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-muted-foreground"
                    />
                    <p className="text-sm leading-7 text-muted-foreground">
                        The project remains shared while control stays with the
                        person responsible for that part of the work.
                    </p>
                </div>
            </div>
        </section>
    );
}

function ResponsibilityPanel({
    eyebrow,
    title,
    description,
    icon: Icon,
    actions,
}: {
    eyebrow: string;
    title: string;
    description: string;
    icon: LucideIcon;
    actions: ResponsibilityAction[];
}) {
    return (
        <article className="min-w-0 rounded-xl bg-surface-1 p-6 sm:p-8 md:row-span-4 md:grid md:grid-rows-subgrid lg:p-10">
            <div className="flex items-center gap-3 text-muted-foreground">
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                <p className="text-xs font-medium uppercase tracking-[0.12em]">
                    {eyebrow}
                </p>
            </div>
            <h3 className="mt-5 text-[1.75rem] font-medium leading-tight tracking-[-0.04em] sm:text-3xl">
                {title}
            </h3>
            <p className="mt-4 max-w-md text-base leading-[1.8] text-muted-foreground">
                {description}
            </p>
            <ul className="mt-7 space-y-4">
                {actions.map(({ label, icon: ActionIcon }) => (
                    <li
                        key={label}
                        className="grid min-w-0 grid-cols-[18px_minmax(0,1fr)] items-start gap-3"
                    >
                        <ActionIcon
                            size={18}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className="mt-[3px] text-muted-foreground"
                        />
                        <span className="text-sm leading-6 text-foreground/85">
                            {label}
                        </span>
                    </li>
                ))}
            </ul>
        </article>
    );
}

/* =========================================================
   COMPLETION
========================================================= */

function CompletionSection() {
    return (
        <section
            aria-labelledby="completion-heading"
            className="bg-surface-1 py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
                    <div>
                        <SectionEyebrow>Finishing the project</SectionEyebrow>
                        <SectionTitle id="completion-heading">
                            Tasks finished.
                            <br />
                            <HeadlineAccent>
                                The outcome still needs approval.
                            </HeadlineAccent>
                        </SectionTitle>
                        <p className={sectionCopy}>
                            Completing the final task does not automatically
                            close the project. The Allocat submits the finished
                            work and the client makes the final decision.
                        </p>
                    </div>
                    <Reveal>
                        <div className="min-w-0">
                            <VideoFrame
                                url={videos.completion}
                                preview={placeholder}
                                title="See how work moves into client review"
                            />
                            <div className="pt-5">
                                <h3 className="text-xl font-medium leading-snug tracking-[-0.035em]">
                                    From completed tasks to confirmed project
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                    See how finished work is submitted and how
                                    the client makes the final completion
                                    decision.
                                </p>
                            </div>
                        </div>
                    </Reveal>
                </div>
                <CompletionSteps />
            </div>
        </section>
    );
}

function CompletionSteps() {
    return (
        <ol
            aria-label="Project completion steps"
            className="mt-10 grid list-none border-y border-border/60 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4"
        >
            {completionSteps.map((step) => {
                const Icon = step.icon;
                return (
                    <li
                        key={step.number}
                        className="grid min-w-0 grid-cols-[28px_minmax(0,1fr)] items-start gap-3 border-b border-border/60 py-5 last:border-b-0 sm:border-b-0 sm:p-5 sm:odd:border-r sm:[&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0 lg:[&:not(:last-child)]:border-r"
                    >
                        <span
                            aria-hidden="true"
                            className={`flex h-7 w-7 items-center justify-center rounded-md bg-surface-2 ${toneIconClass(step.tone)}`}
                        >
                            <Icon size={16} strokeWidth={1.6} />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-sm font-medium leading-6">
                                {step.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
                                {step.description}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

/* =========================================================
   FINAL CTA
========================================================= */

function FinalCta({
    postProjectHref,
    allocatHref,
    allocatLabel,
}: {
    postProjectHref: string;
    allocatHref: string;
    allocatLabel: string;
}) {
    return (
        <section
            aria-labelledby="start-heading"
            className="py-20 sm:py-24 lg:py-28"
        >
            <div className={pageContainer}>
                <div className="mx-auto max-w-4xl text-center">
                    <SectionEyebrow center>Ready to start?</SectionEyebrow>
                    <h2
                        id="start-heading"
                        className="mx-auto mt-6 max-w-[17ch] text-[clamp(2.75rem,6.8vw,5rem)] font-medium leading-[1.05] tracking-[-0.06em]"
                    >
                        Bring the right people into{" "}
                        <HeadlineAccent>the right work.</HeadlineAccent>
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-base leading-[1.8] text-muted-foreground">
                        Start with the project, find the skills it needs and
                        keep the work moving in one place.
                    </p>
                    <div className="mt-8 flex flex-col justify-center gap-3 min-[400px]:flex-row min-[400px]:flex-wrap">
                        <ActionLink to={postProjectHref}>
                            Start a project
                        </ActionLink>
                        <ActionLink to={allocatHref} secondary>
                            {allocatLabel}
                        </ActionLink>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* =========================================================
   VIDEO
========================================================= */

function VideoFrame({
    url,
    preview,
    title,
    compact = false,
}: {
    url: string;
    preview: PreviewClip;
    title: string;
    compact?: boolean;
}) {
    const sourceUrl = url.trim() || preview.url;
    const embedUrl = getYouTubeEmbedUrl(sourceUrl);
    if (embedUrl) {
        return (
            <div className="relative isolate aspect-video rounded-xl border border-border/40 bg-surface-2 dark:border-transparent after:pointer-events-none after:absolute after:-inset-px after:z-10 after:rounded-[inherit] after:content-[''] dark:after:border dark:after:border-[color-mix(in_srgb,var(--foreground)_8%,var(--background))]">
                <iframe
                    src={embedUrl}
                    title={title}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 h-full w-full rounded-[11px]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                />
            </div>
        );
    }
    return (
        <AllocatrVideoPlayer
            key={sourceUrl}
            src={sourceUrl}
            poster={url.trim() ? undefined : preview.poster}
            title={title}
            sample={!url.trim()}
            compact={compact}
        />
    );
}

function getYouTubeEmbedUrl(url: string) {
    if (!url) {
        return "";
    }

    try {
        const parsedUrl = new URL(url);
        let videoId = "";

        if (parsedUrl.hostname.includes("youtu.be")) {
            videoId = parsedUrl.pathname.replace("/", "");
        }

        if (parsedUrl.hostname.includes("youtube.com")) {
            if (parsedUrl.pathname === "/watch") {
                videoId = parsedUrl.searchParams.get("v") ?? "";
            }

            if (parsedUrl.pathname.startsWith("/shorts/")) {
                videoId = parsedUrl.pathname.split("/")[2] ?? "";
            }

            if (parsedUrl.pathname.startsWith("/embed/")) {
                videoId = parsedUrl.pathname.split("/")[2] ?? "";
            }
        }

        if (!videoId) {
            return "";
        }

        return `https://www.youtube.com/embed/${videoId}`;
    } catch {
        return "";
    }
}

/* =========================================================
   MOTION & SHARED ELEMENTS
========================================================= */

function Reveal({
    children,
    className = "",
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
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
            className={`mt-5 max-w-3xl text-[clamp(2.25rem,4vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.055em] ${center ? "mx-auto" : ""}`}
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

export default HowItWorksPage;
