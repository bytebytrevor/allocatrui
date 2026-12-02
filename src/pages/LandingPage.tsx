import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    BriefcaseBusinessIcon,
    CheckIcon,
    CheckCheckIcon,
    CircleDotIcon,
    FileIcon,
    FileTextIcon,
    FolderOpenIcon,
    LayersIcon,
    LayoutGridIcon,
    MessageSquareIcon,
    MoreHorizontalIcon,
    PlusIcon,
    UsersIcon,
} from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { withReturnTo } from "@/auth/onboarding";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import allocatrWordmark from "@/assets/allocatr-light.svg";
import "./LandingPage.css";

const PHOTO = "/images/landing/";
const TEXT_LINK = [
    "relative inline-block w-fit py-[7px] text-[0.9375rem] font-medium text-foreground transition-colors duration-200",
    "after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-[0.35] after:bg-brand-primary after:content-['']",
    "after:transition-[scale] after:duration-300 after:ease-out",
    "hover:text-brand-primary hover:after:scale-x-100 focus-visible:text-brand-primary focus-visible:after:scale-x-100",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary",
].join(" ");
type GalleryItem = {
    image?: string;
    label: string;
    shape: "wide" | "portrait" | "square";
    treatment?: "type" | "studio";
};
const TOP_IMAGES: GalleryItem[] = [
    { image: "design", label: "Design & branding", shape: "wide" },
    {
        image: "architecture",
        label: "Spaces & architecture",
        shape: "portrait",
    },
    { label: "Make it happen.", shape: "square", treatment: "type" },
    { image: "technology", label: "Web & software", shape: "wide" },
    { image: "photography", label: "Photography", shape: "portrait" },
    { image: "creative", label: "Business & advisory", shape: "wide" },
];
const BOTTOM_IMAGES: GalleryItem[] = [
    { image: "craft", label: "Skilled trades", shape: "wide" },
    { image: "planning", label: "Strategy & planning", shape: "portrait" },
    { image: "expert", label: "Technology & collaboration", shape: "wide" },
    {
        label: "A little more possibility.",
        shape: "square",
        treatment: "studio",
    },
    { image: "architecture", label: "Built environments", shape: "wide" },
    { image: "design", label: "Creative thinking", shape: "portrait" },
];

const CAPABILITIES = [
    {
        label: "Creative & design",
        search: "design",
        image: "design",
        copy: "Ideas with a point of view.",
        alt: "A designer developing visual identity concepts on a tablet",
    },
    {
        label: "Technology",
        search: "software",
        image: "technology",
        copy: "Build what comes next.",
        alt: "A developer working across computer screens",
    },
    {
        label: "Trades & technical",
        search: "maintenance",
        image: "craft",
        copy: "Practical skills. Real progress.",
        alt: "A skilled painter finishing an interior",
    },
    {
        label: "Business & advisory",
        search: "consulting",
        image: "creative",
        copy: "A clearer way forward.",
        alt: "Professionals meeting to discuss work",
    },
];
const WORKFLOW = [
    {
        label: "Define the work",
        copy: "Start with a clear brief. Set the scope, expectations and outcome you have in mind.",
        icon: FileTextIcon,
    },
    {
        label: "Find your people",
        copy: "Explore skills and experience, then invite Allocats who fit what your project needs.",
        icon: UsersIcon,
    },
    {
        label: "Make it happen",
        copy: "Allocate tasks, share feedback and keep the work connected through delivery.",
        icon: CheckCheckIcon,
    },
];
const FAQS = [
    {
        question: "What is an Allocat?",
        answer: "An Allocat is someone who brings a skill, trade, profession or specialist expertise to project work. Their profile helps you explore their capabilities and experience.",
    },
    {
        question: "What kind of work can I use Allocatr for?",
        answer: "Allocatr supports projects across creative work, technology, skilled trades, technical services and advisory work. Start with the outcome you need, then explore the people and skills that can help you deliver it.",
    },
    {
        question: "Do I need to find someone before creating a project?",
        answer: "No. You can create your project first, define the brief and then discover and invite relevant Allocats from your workspace.",
    },
    {
        question: "What happens after someone joins my project?",
        answer: "You can keep tasks, files, comments, messages and planning together in the project workspace. The tools and actions available to each person follow their project permissions.",
    },
];

export default function LandingPage() {
    const { user } = useAuth();
    const projectHref = user
        ? "/projects/new"
        : withReturnTo("/register", "/projects/new");
    const expertHref = user
        ? user.isAllocat
            ? "/allocats/profile"
            : "/profile"
        : "/register";
    const expertAction = user?.isAllocat
        ? "Open my Allocat profile"
        : user
          ? "Open my profile"
          : "Become an Allocat";
    return (
        <div className="allocatr-landing dark isolate w-full bg-background text-foreground antialiased [color-scheme:dark] [font-family:var(--font-primary,inherit)] [--landing-hero-bg:var(--background)] [&_a]:no-underline [&_button]:cursor-pointer motion-reduce:[&_*]:animate-none motion-reduce:[&_*]:transition-none motion-reduce:[&_*]:scroll-auto">
            <a
                className="fixed left-2 top-2 z-[200] -translate-y-[200%] rounded-md bg-brand-primary px-[18px] py-3 text-secondary-foreground focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                href="#landing-main"
            >
                Skip to content
            </a>
            <div className="sticky top-0 z-[100] bg-background">
                <SiteHeader appearance="landing" />
            </div>
            <main
                id="landing-main"
                tabIndex={-1}
                className="scroll-mt-16 focus:outline-none"
            >
                <GalleryHero projectHref={projectHref} />
                <div className="flex items-center justify-between gap-10 border-y border-border py-[30px] min-[501px]:py-12 mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14">
                    <p className="text-xl font-medium leading-[1.4] tracking-[-0.035em] min-[501px]:text-[clamp(1.3rem,2vw,1.875rem)]">
                        A world of capability.
                        <br />
                        <span className="text-muted-foreground">
                            One place to bring it together.
                        </span>
                    </p>
                    <span className="hidden text-sm leading-[1.8] text-muted-foreground min-[801px]:inline">
                        For the ideas you’re ready to start.
                        <br />
                        And the work you’re ready to do.
                    </span>
                </div>
                <section
                    className="py-[4.5rem] min-[501px]:py-[clamp(5rem,8vw,8.125rem)]"
                    aria-labelledby="capability-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14">
                        <div className="flex flex-col items-start gap-[25px] min-[801px]:flex-row min-[801px]:items-end min-[801px]:justify-between min-[801px]:gap-[30px] min-[1101px]:gap-[50px]">
                            <div>
                                <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                                    FIND YOUR PEOPLE
                                </p>
                                <h2
                                    className="mt-5 scroll-mt-24 text-[2.35rem] font-medium leading-[1.12] tracking-[-0.065em] min-[501px]:text-[clamp(2.5rem,4.2vw,4.15rem)] min-[501px]:leading-[1.08]"
                                    id="capability-heading"
                                >
                                    Whatever the work.
                                    <br />
                                    <span className="text-muted-foreground">
                                        There’s a skill for that.
                                    </span>
                                </h2>
                            </div>
                            <div className="max-w-[460px] min-[801px]:w-[270px] min-[801px]:shrink-0 min-[1101px]:w-[310px] [&>a]:mt-[18px]">
                                <p className="text-base leading-[1.8] text-muted-foreground">
                                    Creative minds. Practical skills. Specialist
                                    expertise. Find the people who can move your
                                    project forward.
                                </p>
                                <Link to="/discover" className={TEXT_LINK}>
                                    Explore Allocats
                                </Link>
                            </div>
                        </div>
                        <div className="mt-[35px] grid grid-cols-2 gap-x-[14px] gap-y-6 min-[501px]:gap-[18px] min-[801px]:mt-[54px] min-[801px]:grid-cols-4 min-[801px]:gap-6">
                            {CAPABILITIES.map(
                                ({ label, search, image, copy, alt }) => (
                                    <Link
                                        className="group min-w-0 text-foreground even:pt-[30px] max-[800px]:[&:nth-child(n+3)]:mt-[18px] min-[801px]:even:pt-[38px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                                        key={label}
                                        to={`/discover?search=${encodeURIComponent(search)}`}
                                    >
                                        <div className="relative aspect-[0.75] overflow-hidden rounded-lg bg-surface-3 min-[501px]:aspect-[0.89]">
                                            <img
                                                className="block size-full scale-100 object-cover saturate-[0.7] transition-[scale,filter] duration-700 ease-out motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:scale-[1.04] group-hover:saturate-100 group-focus-visible:saturate-100 motion-reduce:transition-none"
                                                src={`${PHOTO}${image}.jpg`}
                                                alt={alt}
                                                width="600"
                                                height="700"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <span
                                                className="absolute bottom-2.5 right-2.5 flex size-8 items-center justify-center rounded-lg bg-brand-primary text-secondary-foreground transition-transform duration-200 group-hover:rotate-90 motion-reduce:transform-none min-[501px]:bottom-4 min-[501px]:right-4 min-[501px]:size-10"
                                                aria-hidden="true"
                                            >
                                                <PlusIcon size={20} />
                                            </span>
                                        </div>
                                        <h3 className="mt-3.5 text-[0.9375rem] font-medium leading-[1.4] tracking-[-0.025em] min-[501px]:mt-5 min-[501px]:text-[1.0625rem]">
                                            {label}
                                        </h3>
                                        <p className="mt-[7px] text-xs leading-[1.6] text-muted-foreground min-[501px]:text-sm">
                                            {copy}
                                        </p>
                                    </Link>
                                ),
                            )}
                        </div>
                    </div>
                </section>
                <section
                    className="border-y border-border/60 bg-surface-1 py-[4.5rem] min-[501px]:py-[clamp(5rem,8vw,8.125rem)]"
                    aria-labelledby="workspace-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14 grid items-center gap-[35px] min-[501px]:gap-[50px] min-[801px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] min-[801px]:gap-[35px] min-[1101px]:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] min-[1101px]:gap-[clamp(40px,6vw,90px)]">
                        <div className="min-w-0">
                            <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                                THE MATCH IS JUST THE START
                            </p>
                            <h2
                                className="mt-5 text-[2.35rem] font-medium leading-[1.12] tracking-[-0.065em] min-[501px]:text-[clamp(2.5rem,4.2vw,4.15rem)] min-[501px]:leading-[1.08]"
                                id="workspace-heading"
                            >
                                Good people.
                                <br />
                                One{" "}
                                <em className="[font-family:Georgia,serif] font-normal italic text-foreground">
                                    shared
                                </em>
                                <br />
                                workspace.
                            </h2>
                            <p className="mt-[25px] max-w-[390px] text-base leading-[1.8] text-muted-foreground">
                                Bring the brief, the people and the next steps
                                together. From the first conversation to the
                                final handover, keep the project in view.
                            </p>
                            <ul className="mb-[34px] mt-[26px] grid list-none gap-[13px] p-0 text-sm text-foreground/85 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_svg]:shrink-0 [&_svg]:text-brand-primary">
                                <li>
                                    <CheckIcon size={15} aria-hidden="true" />
                                    Clear tasks and responsibilities
                                </li>
                                <li>
                                    <CheckIcon size={15} aria-hidden="true" />
                                    Files, feedback and conversations together
                                </li>
                                <li>
                                    <CheckIcon size={15} aria-hidden="true" />
                                    Progress everyone can follow
                                </li>
                            </ul>
                            <Link
                                to={projectHref}
                                className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-brand-primary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--brand-primary)_95%,var(--brand-charcoal))]"
                            >
                                Start a project
                            </Link>
                        </div>
                        <WorkspacePreview />
                    </div>
                </section>
                <section
                    className="py-[4.5rem] min-[501px]:py-[clamp(5rem,8vw,8.125rem)]"
                    aria-labelledby="how-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14">
                        <div className="flex flex-col items-start gap-[25px] min-[801px]:flex-row min-[801px]:items-end min-[801px]:justify-between min-[801px]:gap-[30px] min-[1101px]:gap-[50px]">
                            <div>
                                <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                                    FROM IDEA TO DELIVERY
                                </p>
                                <h2
                                    className="mt-5 text-[2.35rem] font-medium leading-[1.12] tracking-[-0.065em] min-[501px]:text-[clamp(2.5rem,4.2vw,4.15rem)] min-[501px]:leading-[1.08]"
                                    id="how-heading"
                                >
                                    A little less back and forth.
                                    <br />
                                    <span className="text-muted-foreground">
                                        A lot more moving forward.
                                    </span>
                                </h2>
                            </div>
                            <Link to="/how-it-works" className={TEXT_LINK}>
                                How Allocatr works
                            </Link>
                        </div>
                        <div className="mt-[35px] grid grid-cols-1 gap-[30px] border-t border-border pt-[30px] min-[501px]:mt-[65px] min-[501px]:grid-cols-3 min-[501px]:gap-[25px] min-[501px]:pt-10 min-[801px]:gap-[60px]">
                            {WORKFLOW.map(({ label, copy, icon: Icon }) => (
                                <article
                                    className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-[18px] min-[501px]:block"
                                    key={label}
                                >
                                    <span className="row-span-2 grid size-[42px] place-items-center rounded-lg border border-border bg-surface-2 text-brand-primary min-[501px]:size-[47px]">
                                        <Icon
                                            size={23}
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h3 className="text-[1.1875rem] font-medium tracking-[-0.035em] min-[501px]:mt-6 min-[501px]:text-lg min-[801px]:text-xl">
                                        {label}
                                    </h3>
                                    <p className="mt-[9px] text-base leading-[1.8] text-muted-foreground min-[501px]:mt-3.5 min-[501px]:max-w-[320px]">
                                        {copy}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
                <section
                    className="pb-[65px] pt-[25px] min-[801px]:pb-20"
                    aria-labelledby="expert-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14 grid items-center gap-[35px] min-[501px]:gap-[50px] min-[801px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[801px]:gap-12 min-[1101px]:gap-20">
                        <div className="relative order-2 min-h-[350px] self-stretch overflow-hidden rounded-xl bg-surface-2 after:absolute after:inset-x-0 after:bottom-0 after:top-1/2 after:bg-linear-to-t after:from-background/75 after:to-transparent after:content-[''] min-[501px]:min-h-[450px] min-[801px]:order-none min-[801px]:min-h-[490px] min-[1101px]:min-h-[560px]">
                            <img
                                className="absolute inset-0 size-full object-cover object-[45%_center] saturate-[0.6]"
                                src={`${PHOTO}expert.jpg`}
                                alt="A team collaborating on a software project"
                                width="1400"
                                height="934"
                                loading="lazy"
                                decoding="async"
                            />
                            <span className="absolute bottom-[26px] left-[26px] right-[26px] z-[1] text-[0.8125rem] text-primary-foreground">
                                Different skills. A shared outcome.
                            </span>
                        </div>
                        <div className="min-w-0 min-[801px]:py-[45px] [&>a]:mt-8">
                            <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                                FOR PEOPLE WHO DO GOOD WORK
                            </p>
                            <h2
                                className="mt-5 text-[3.2rem] font-medium leading-[1.08] tracking-[-0.065em] min-[501px]:text-[clamp(3.3rem,7.5vw,5rem)] min-[801px]:text-[clamp(3rem,5.3vw,5.3rem)]"
                                id="expert-heading"
                            >
                                Your skills.
                                <br />
                                Your next
                                <br />
                                <em className="[font-family:Georgia,serif] font-normal italic text-brand-primary">
                                    possibility.
                                </em>
                            </h2>
                            <p className="mt-[25px] max-w-[390px] text-base leading-[1.8] text-muted-foreground">
                                Bring what you know to work that needs it. Build
                                your professional profile, show your experience
                                and take on projects as an Allocat.
                            </p>
                            <Link
                                to={expertHref}
                                className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-brand-primary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--brand-primary)_95%,var(--brand-charcoal))]"
                            >
                                {expertAction}
                            </Link>
                        </div>
                    </div>
                </section>
                <section
                    className="border-t border-border py-[4.5rem] min-[501px]:py-[clamp(5rem,8vw,8.125rem)]"
                    aria-labelledby="faq-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14 grid gap-[35px] min-[501px]:gap-[50px] min-[801px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] min-[801px]:gap-12 min-[1101px]:gap-20">
                        <div>
                            <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                                A FEW THINGS TO KNOW
                            </p>
                            <h2
                                className="mt-5 text-[2.35rem] font-medium leading-[1.12] tracking-[-0.065em] min-[501px]:text-[clamp(2.5rem,4.2vw,4.15rem)] min-[501px]:leading-[1.08]"
                                id="faq-heading"
                            >
                                Good questions.
                                <br />
                                <span className="text-muted-foreground">
                                    Clear answers.
                                </span>
                            </h2>
                        </div>
                        <FaqAccordion />
                    </div>
                </section>
                <section
                    className="relative overflow-hidden border-t border-border/70 bg-surface-1"
                    aria-labelledby="start-heading"
                >
                    <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14 relative overflow-hidden pb-[85px] pt-[65px] text-center min-[501px]:pb-[95px] min-[501px]:pt-[75px] min-[801px]:pb-[120px] min-[801px]:pt-[85px]">
                        <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em]">
                            YOUR NEXT PROJECT STARTS HERE
                        </p>
                        <h2
                            className="relative z-[1] mt-[25px] text-[4.1rem] font-medium leading-none tracking-[-0.065em] min-[501px]:text-[clamp(4rem,8vw,8rem)] min-[501px]:leading-[0.98]"
                            id="start-heading"
                        >
                            Let’s make
                            <br />
                            <em className="[font-family:Georgia,serif] font-normal italic text-brand-primary">
                                it happen.
                            </em>
                        </h2>
                        <div className="relative z-[1] mt-8 flex justify-center gap-2.5 min-[501px]:mt-10 min-[501px]:gap-3">
                            <Link
                                to={projectHref}
                                className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-brand-primary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--brand-primary)_95%,var(--brand-charcoal))]"
                            >
                                Post a project
                            </Link>
                            <Link
                                to="/discover"
                                className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-background text-foreground hover:bg-[color-mix(in_srgb,var(--background)_85%,var(--surface-3))]"
                            >
                                Find Allocats
                            </Link>
                        </div>
                        <img
                            src={allocatrWordmark}
                            alt=""
                            aria-hidden="true"
                            width="1000"
                            height="300"
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="pointer-events-none absolute bottom-[-30px] left-1/2 h-auto w-[125%] max-w-none -translate-x-1/2 select-none opacity-[0.035] min-[501px]:bottom-[-70px] min-[501px]:w-full"
                        />
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}

function FaqAccordion() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const instanceId = useId();
    const reducedMotion = useReducedMotion();

    return (
        <div className="min-w-0">
            {FAQS.map(({ question, answer }, index) => {
                const isOpen = openIndex === index;
                const triggerId = `${instanceId}-faq-${index}-trigger`;
                const panelId = `${instanceId}-faq-${index}-panel`;
                return (
                    <div
                        key={question}
                        className="border-b border-border first:border-t"
                    >
                        <h3>
                            <button
                                type="button"
                                id={triggerId}
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                onClick={() =>
                                    setOpenIndex((current) =>
                                        current === index ? null : index,
                                    )
                                }
                                className="flex w-full items-center justify-between gap-[25px] bg-transparent py-[22px] text-left text-[0.9375rem] font-medium leading-[1.5] tracking-[-0.02em] min-[501px]:py-[25px] min-[501px]:text-base focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                            >
                                {question}
                                <PlusIcon
                                    size={20}
                                    aria-hidden="true"
                                    className={`shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-45" : "rotate-0"}`}
                                />
                            </button>
                        </h3>
                        <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            aria-hidden={!isOpen}
                            inert={!isOpen}
                            initial={false}
                            animate={{
                                height: isOpen ? "auto" : 0,
                                opacity: isOpen ? 1 : 0,
                            }}
                            transition={{
                                duration: reducedMotion ? 0 : 0.32,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden"
                        >
                            <p className="pb-[25px] pr-[30px] text-base leading-[1.8] text-muted-foreground">
                                {answer}
                            </p>
                        </motion.div>
                    </div>
                );
            })}
        </div>
    );
}

function GalleryHero({ projectHref }: { projectHref: string }) {
    const heroRef = useRef<HTMLElement>(null);
    const inView = useInView(heroRef);
    const reducedMotion = useReducedMotion();
    const [pageHidden, setPageHidden] = useState(
        () => typeof document !== "undefined" && document.hidden,
    );
    useEffect(() => {
        const update = () => setPageHidden(document.hidden);
        document.addEventListener("visibilitychange", update);
        return () => document.removeEventListener("visibilitychange", update);
    }, []);
    const stopped = pageHidden || !inView || Boolean(reducedMotion);
    return (
        <section
            ref={heroRef}
            className="relative min-h-[770px] overflow-hidden bg-background min-[501px]:min-h-[800px] min-[801px]:min-h-[clamp(760px,calc(100svh-68px),940px)]"
            aria-labelledby="landing-heading"
        >
            <div
                className="landing-gallery pointer-events-none absolute inset-0 select-none overflow-hidden"
                data-paused={stopped}
                aria-hidden="true"
            >
                <GalleryRow items={TOP_IMAGES} direction="left" />
                <GalleryRow items={BOTTOM_IMAGES} direction="right" />
                <div className="landing-gallery-shade pointer-events-none absolute inset-0" />
            </div>
            <div className="mx-auto w-full max-w-[92rem] px-5 min-[501px]:px-8 min-[1101px]:px-14 relative z-[2] flex min-h-[inherit] flex-col justify-start pb-[25px] pt-[205px] min-[501px]:justify-center min-[501px]:pb-[30px] min-[501px]:pt-[175px] min-[801px]:pb-[38px] min-[801px]:pt-[125px]">
                <p className="text-[0.625rem] font-medium leading-[1.6] tracking-[0.13em] text-muted-foreground min-[501px]:text-xs min-[501px]:tracking-[0.16em] mb-[22px] flex items-center gap-3 text-foreground/85 min-[501px]:mb-6">
                    <span className="h-px w-[27px] bg-brand-primary" />
                    WORK, BETTER ALLOCATED
                </p>
                <h1
                    className="relative w-fit max-w-[1200px] text-[clamp(3.45rem,13.8vw,4.5rem)] font-semibold leading-none tracking-[-0.075em] min-[501px]:text-[clamp(4rem,10.4vw,6.8rem)] min-[501px]:leading-[0.98] min-[801px]:text-[clamp(4.3rem,9.15vw,9.5rem)]"
                    id="landing-heading"
                >
                    Good work.
                    <br />
                    Better{" "}
                    <em className="[font-family:Georgia,serif] font-normal italic text-brand-primary">
                        allocated.
                    </em>
                </h1>
                <div className="mt-[30px] flex flex-col items-start gap-6 min-[501px]:mt-12 min-[501px]:gap-[25px] min-[801px]:mt-[65px] min-[801px]:flex-row min-[801px]:items-center min-[801px]:justify-between min-[1101px]:gap-12">
                    <p className="text-[1.0625rem] font-medium leading-[1.45] tracking-[-0.02em] text-foreground min-[501px]:text-[clamp(1.1rem,1.7vw,1.5rem)]">
                        Find the right people.
                        <br />
                        Bring your project to life.
                    </p>
                    <div className="flex w-full flex-wrap items-center gap-[9px] [&>a]:grow min-[501px]:w-auto min-[501px]:gap-3 min-[501px]:[&>a]:grow-0">
                        <Link
                            to={projectHref}
                            className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-brand-primary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--brand-primary)_95%,var(--brand-charcoal))]"
                        >
                            Start a project
                        </Link>
                        <Link
                            to="/discover"
                            className="relative inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border px-5 py-3.5 text-[0.8125rem] font-semibold leading-[1.4] transition-[background-color] duration-200 ease-out motion-reduce:transition-none min-[501px]:min-h-[54px] min-[501px]:px-7 min-[501px]:text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary border-transparent bg-background text-foreground hover:bg-[color-mix(in_srgb,var(--background)_85%,var(--surface-3))]"
                        >
                            Explore Allocats
                        </Link>
                    </div>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-[35px] min-[501px]:mt-[50px] min-[501px]:gap-5 min-[501px]:pt-0 min-[801px]:mt-[78px]">
                    <a
                        href="#capability-heading"
                        className="max-w-[230px] text-[0.6875rem] leading-[1.6] text-muted-foreground hover:text-brand-primary min-[501px]:max-w-none min-[501px]:text-[0.8125rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                    >
                        A world of skills, ready for your next idea
                    </a>
                </div>
            </div>
        </section>
    );
}

const TILE_DIMENSIONS = {
    wide: "h-[180px] w-[265px] min-[501px]:h-[220px] min-[501px]:w-[320px] min-[801px]:h-[258px] min-[1600px]:h-[280px] min-[1600px]:w-[440px]",
    portrait:
        "h-[190px] w-[140px] min-[501px]:h-[230px] min-[501px]:w-[170px] min-[801px]:h-[285px] min-[801px]:w-[204px]",
    square: "h-[180px] w-[180px] min-[501px]:h-[220px] min-[501px]:w-[220px] min-[801px]:h-[258px] min-[801px]:w-[270px]",
} as const;
const TILE_OFFSETS = [
    "mt-[15px] min-[501px]:mt-[34px]",
    "mt-0.5",
    "mt-[25px] min-[501px]:mt-[46px]",
    "mt-[15px]",
    "mt-[45px]",
    "mt-0",
] as const;

function GalleryRow({
    items,
    direction,
}: {
    items: GalleryItem[];
    direction: "left" | "right";
}) {
    const top =
        direction === "left"
            ? "top-[22px] min-[501px]:top-7 min-[801px]:top-6 min-[1600px]:top-8"
            : "top-[468px] min-[501px]:top-[420px] min-[801px]:top-[415px] min-[1600px]:top-[435px]";
    return (
        <div className={`absolute left-0 h-[310px] w-full ${top}`}>
            <div
                data-direction={direction}
                className={`landing-gallery-track flex w-max ${direction === "right" ? "[--gallery-direction:reverse] [--gallery-duration:115s]" : ""}`}
            >
                {[0, 1].map((set) => (
                    <div
                        key={set}
                        className="flex shrink-0 items-start gap-[25px] pr-[25px] min-[501px]:gap-[35px] min-[501px]:pr-[35px] min-[801px]:gap-16 min-[801px]:pr-16 min-[1600px]:gap-[85px] min-[1600px]:pr-[85px]"
                    >
                        {items.map((item, index) => (
                            <div
                                key={`${item.label}-${index}`}
                                className={[
                                    "relative shrink-0 overflow-hidden rounded-lg",
                                    TILE_DIMENSIONS[item.shape],
                                    TILE_OFFSETS[index],
                                    item.shape === "wide"
                                        ? direction === "right"
                                            ? "min-[801px]:max-[1599px]:w-[365px]"
                                            : "min-[801px]:max-[1599px]:w-[382px]"
                                        : "",
                                    item.treatment === "type"
                                        ? "bg-brand-primary p-[15px] text-secondary-foreground min-[501px]:p-[21px]"
                                        : "",
                                    item.treatment === "studio"
                                        ? "flex flex-col justify-between bg-brand-secondary p-4 text-brand-primary min-[501px]:p-6"
                                        : item.treatment
                                          ? ""
                                          : "bg-surface-3",
                                ].join(" ")}
                            >
                                {item.image ? (
                                    <>
                                        <img
                                            className="block size-full object-cover saturate-[0.82]"
                                            src={`${PHOTO}${item.image}.jpg`}
                                            alt=""
                                            width="650"
                                            height="450"
                                            decoding="async"
                                            draggable="false"
                                        />
                                        <span className="absolute inset-x-3 bottom-3 z-[1] text-[0.5rem] font-medium text-primary-foreground before:absolute before:-inset-x-4 before:-bottom-4 before:-top-[35px] before:-z-10 before:bg-linear-to-t before:from-background/80 before:to-transparent before:content-[''] min-[501px]:inset-x-4 min-[501px]:bottom-4 min-[501px]:text-xs">
                                            {item.label}
                                        </span>
                                    </>
                                ) : item.treatment === "type" ? (
                                    <>
                                        <span className="text-[0.4rem] font-semibold tracking-[0.17em] min-[501px]:text-[0.54rem]">
                                            A LITTLE AMBITION
                                        </span>
                                        <strong className="mt-3 block text-[2rem] leading-[0.9] tracking-[-0.09em] min-[501px]:mt-5 min-[501px]:text-[3rem]">
                                            MAKE
                                            <br />
                                            IT
                                            <br />
                                            <i className="[font-family:Georgia,serif] font-normal italic">
                                                HAPPEN.
                                            </i>
                                        </strong>
                                        <span className="absolute bottom-5 right-[18px]">
                                            <PlusIcon size={22} />
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <div className="relative mx-auto h-[100px] w-40 origin-top scale-[0.65] min-[501px]:mt-1 min-[501px]:h-[150px] min-[501px]:scale-100">
                                            <span className="absolute top-0 block h-[140px] w-[66px] rotate-[30deg] rounded-full border-[16px] border-brand-primary" />
                                            <span className="absolute left-11 top-[15px] block h-[140px] w-[66px] rotate-[30deg] rounded-full border-[16px] border-brand-secondary-highlight" />
                                            <span className="absolute left-[88px] top-0 block h-[140px] w-[66px] rotate-[30deg] rounded-full border-[16px] border-foreground" />
                                        </div>
                                        <span className="text-[0.4rem] font-semibold tracking-[0.17em] min-[501px]:text-[0.54rem]">
                                            GOOD PEOPLE. GOOD WORK.
                                        </span>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

type DemoView = "tasks" | "files" | "messages";
const DEMO_TABS = [
    { id: "tasks", label: "Tasks", icon: LayoutGridIcon },
    { id: "files", label: "Files", icon: FolderOpenIcon },
    { id: "messages", label: "Messages", icon: MessageSquareIcon },
] as const;
function WorkspacePreview() {
    const [view, setView] = useState<DemoView>("tasks");
    const instanceId = useId();
    const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
    function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const next =
            event.key === "ArrowRight"
                ? (index + 1) % 3
                : event.key === "ArrowLeft"
                  ? (index + 2) % 3
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? 2
                      : -1;
        if (next < 0) return;
        event.preventDefault();
        setView(DEMO_TABS[next].id);
        tabsRef.current[next]?.focus();
    }
    return (
        <div className="min-w-0 overflow-hidden rounded-[10px] border border-border bg-background shadow-xl shadow-background/50 min-[501px]:mx-auto min-[501px]:w-full min-[501px]:max-w-[650px] min-[501px]:rounded-xl min-[801px]:rotate-1 min-[801px]:self-center">
            <div className="flex min-h-[46px] items-center gap-2.5 border-b border-border bg-surface-2 px-3.5 py-[13px] min-[501px]:gap-[15px] min-[501px]:px-5">
                <span className="flex gap-[5px]">
                    <i className="size-1.5 rounded-full bg-muted-foreground" />
                    <i className="size-1.5 rounded-full bg-muted-foreground" />
                    <i className="size-1.5 rounded-full bg-muted-foreground" />
                </span>
                <p className="text-xs text-muted-foreground">
                    Project workspace
                </p>
                <span className="ml-auto text-xs text-muted-foreground">
                    Example project
                </span>
            </div>
            <div className="px-[15px] pb-[17px] pt-[22px] min-[501px]:px-[25px] min-[501px]:pb-5 min-[501px]:pt-[27px] min-[801px]:px-[17px] min-[801px]:pb-[17px] min-[801px]:pt-7 min-[1101px]:px-6">
                <div className="flex items-center gap-2 min-[501px]:gap-3">
                    <span className="grid h-[35px] w-8 shrink-0 place-items-center rounded-lg bg-surface-3 text-brand-primary min-[501px]:size-[41px]">
                        <BriefcaseBusinessIcon size={19} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs tracking-[0.13em] text-muted-foreground">
                            PROJECT WORKSPACE
                        </p>
                        <h3 className="mt-[5px] text-[0.9375rem] font-medium leading-[1.4] tracking-[-0.025em] min-[501px]:text-base min-[801px]:text-[0.9375rem]">
                            Brand & website launch
                        </h3>
                    </div>
                    <span className="ml-auto flex items-center gap-[5px] text-xs text-brand-primary">
                        <CircleDotIcon size={12} aria-hidden="true" />
                        Active
                    </span>
                </div>
                <div className="pt-[26px]">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Project progress</span>
                        <strong className="text-xs font-medium text-brand-primary">
                            33%
                        </strong>
                    </div>
                    <span className="mt-2.5 block h-1 overflow-hidden rounded-full bg-surface-3">
                        <i className="block h-full w-1/3 rounded-full bg-brand-primary" />
                    </span>
                </div>
                <div
                    role="tablist"
                    aria-label="Explore the example workspace"
                    className="mt-5 flex gap-5 border-b border-border min-[501px]:mt-[26px] min-[501px]:gap-[23px]"
                >
                    {DEMO_TABS.map(({ id, label, icon: Icon }, index) => (
                        <button
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent py-2 text-sm text-muted-foreground aria-selected:border-brand-primary aria-selected:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                            ref={(element) => {
                                tabsRef.current[index] = element;
                            }}
                            key={id}
                            id={`${instanceId}-${id}-tab`}
                            role="tab"
                            type="button"
                            aria-selected={view === id}
                            tabIndex={view === id ? 0 : -1}
                            aria-controls={`${instanceId}-panel`}
                            onClick={() => setView(id)}
                            onKeyDown={(event) => onTabKey(event, index)}
                        >
                            <Icon size={14} aria-hidden="true" />
                            {label}
                        </button>
                    ))}
                </div>
                <div
                    role="tabpanel"
                    id={`${instanceId}-panel`}
                    aria-labelledby={`${instanceId}-${view}-tab`}
                    className="pt-[21px] min-[501px]:min-h-[250px] min-[801px]:min-h-[244px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                    tabIndex={0}
                >
                    {view === "tasks" ? (
                        <div className="grid grid-cols-1 gap-[18px] min-[501px]:grid-cols-3 min-[501px]:gap-2.5">
                            <DemoLane
                                title="Pending"
                                tone="pending"
                                titleText="Review & handover"
                                tags={["Review", "Delivery"]}
                            />
                            <DemoLane
                                title="Active"
                                tone="active"
                                titleText="Build the website"
                                tags={["Development", "Design"]}
                            />
                            <DemoLane
                                title="Complete"
                                tone="complete"
                                titleText="Define the direction"
                                tags={["Strategy", "Brief"]}
                            />
                        </div>
                    ) : view === "files" ? (
                        <div className="grid gap-[11px]">
                            {[
                                {
                                    name: "Project brief.pdf",
                                    detail: "Scope and project expectations",
                                    icon: FileTextIcon,
                                },
                                {
                                    name: "Brand assets.zip",
                                    detail: "Shared project resources",
                                    icon: LayersIcon,
                                },
                                {
                                    name: "Website handover.pdf",
                                    detail: "Delivery and review notes",
                                    icon: FileIcon,
                                },
                            ].map(({ name, detail, icon: Icon }) => (
                                <div
                                    className="flex items-center gap-3 rounded-lg border border-border p-[13px]"
                                    key={name}
                                >
                                    <span className="grid h-[35px] w-8 shrink-0 place-items-center rounded-md bg-surface-3 text-brand-primary">
                                        <Icon size={19} aria-hidden="true" />
                                    </span>
                                    <div>
                                        <strong className="text-xs font-medium">
                                            {name}
                                        </strong>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {detail}
                                        </p>
                                    </div>
                                    <CheckIcon
                                        className="ml-auto shrink-0 text-status-complete-foreground"
                                        size={16}
                                        aria-hidden="true"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid gap-[18px]">
                            <div className="flex items-start gap-2.5">
                                <span className="grid size-[27px] shrink-0 place-items-center rounded-full bg-surface-3 text-xs text-foreground">
                                    PO
                                </span>
                                <div>
                                    <strong className="text-xs font-medium">
                                        Project owner
                                    </strong>
                                    <p className="mt-[5px] text-xs leading-[1.7] text-muted-foreground">
                                        The brief and brand assets are in Files.
                                        Let’s use this thread to keep decisions
                                        together.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <span className="grid size-[27px] shrink-0 place-items-center rounded-full bg-surface-3 text-xs text-foreground">
                                    AL
                                </span>
                                <div>
                                    <strong className="text-xs font-medium">
                                        Allocat
                                    </strong>
                                    <p className="mt-[5px] text-xs leading-[1.7] text-muted-foreground">
                                        All clear. I’ll share the website
                                        direction here for feedback before the
                                        next stage.
                                    </p>
                                </div>
                            </div>
                            <p className="border-t border-border pt-[15px] text-xs text-muted-foreground">
                                Feedback stays connected to the project.
                            </p>
                        </div>
                    )}
                </div>
                <p className="mt-4 text-xs leading-[1.5] text-muted-foreground">
                    An illustration of how your project can come together.
                </p>
            </div>
        </div>
    );
}
function DemoLane({
    title,
    tone,
    titleText,
    tags,
}: {
    title: string;
    tone: "pending" | "active" | "complete";
    titleText: string;
    tags: string[];
}) {
    const dot = {
        pending: "bg-status-pending",
        active: "bg-status-active",
        complete: "bg-status-complete",
    }[tone];
    return (
        <div className="min-w-0">
            <div className="flex items-center gap-[5px] text-xs">
                <span className={`size-[5px] rounded-full ${dot}`} />
                <strong className="font-medium text-foreground/85">
                    {title}
                </strong>
                <small className="ml-[3px] text-xs text-muted-foreground min-[501px]:ml-auto">
                    1
                </small>
            </div>
            <div className="mt-[9px] grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 rounded-lg border border-border bg-card p-[13px] min-[501px]:mt-[13px] min-[501px]:block min-[501px]:px-3 min-[501px]:py-[15px] min-[801px]:px-2 min-[1101px]:px-3">
                <div className="col-start-2 row-start-1 flex items-center justify-between gap-3 text-muted-foreground">
                    <span
                        className={`grid size-3.5 place-items-center rounded-full border ${tone === "complete" ? "border-status-complete bg-status-complete text-secondary-foreground" : "border-muted-foreground"}`}
                    >
                        {tone === "complete" ? (
                            <CheckIcon size={13} aria-hidden="true" />
                        ) : (
                            <span />
                        )}
                    </span>
                    <MoreHorizontalIcon size={15} aria-hidden="true" />
                </div>
                <h4 className="col-start-1 row-start-1 text-sm font-medium leading-[1.5] text-foreground min-[501px]:mt-[13px] min-[501px]:min-h-[37px]">
                    {titleText}
                </h4>
                <p className="col-start-1 row-start-2 mt-1 flex flex-wrap gap-1 min-[501px]:mt-3">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded bg-surface-3 px-[5px] py-[3px] text-xs text-muted-foreground"
                        >
                            {tag}
                        </span>
                    ))}
                </p>
                <div className="col-span-full mt-1.5 flex items-center justify-between gap-1 border-t border-border pt-2 text-xs leading-[1.5] text-muted-foreground min-[501px]:mt-[18px] min-[501px]:pt-2.5">
                    <span>
                        {tone === "pending"
                            ? "Project owner"
                            : "Assigned Allocat"}
                    </span>
                    <MessageSquareIcon size={12} aria-hidden="true" />
                </div>
            </div>
        </div>
    );
}
