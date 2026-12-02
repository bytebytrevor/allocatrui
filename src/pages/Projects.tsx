import {
    type ComponentType,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { MotionConfig, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    BanIcon,
    BriefcaseBusinessIcon,
    CheckCircle2Icon,
    CheckIcon,
    CircleDotIcon,
    Clock3Icon,
    FolderOpenIcon,
    InboxIcon,
    LoaderCircleIcon,
    MoreHorizontalIcon,
    PlusIcon,
    RefreshCwIcon,
    SearchIcon,
    SendIcon,
    SparklesIcon,
    XIcon,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/api/axios";
import { useAuth } from "@/auth/AuthContext";
import DashboardMainNav from "@/components/DashboardMainNav";
import WorkspaceDiscoverySidebar from "@/components/WorkspaceDiscoverySidebar";
import LoadingState from "@/components/LoadingState";
import { GridView, ListView } from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ProjectInvitationDialog, {
    InvitationActions,
    type InvitationAction,
} from "@/components/ProjectInvitationDialog";
import ViewModeToggle from "@/components/ViewModeToggle";
import SortDropdown from "@/components/SortDropdown";
import type { Project } from "@/Types/project";
import type { ProjectAllocatStatus } from "@/Types/enums";
/* =========================================================
   TYPES
========================================================= */
type ProjectView = "grid" | "list";
type ProjectFilter = "active" | "pending" | "closed" | "cancelled";
type WorkspaceSection = "projects" | "work";
type WorkFilter = "invitations" | "active" | "completed" | "cancelled";
type ProjectSort = "newest" | "oldest" | "title-asc" | "title-desc";
type WorkspaceIcon = ComponentType<{
    size?: number;
    className?: string;
}>;
type SummaryItem = {
    label: string;
    value: number;
    icon: WorkspaceIcon;
    emphasis?: "primary" | "warning" | "success" | "danger";
    active?: boolean;
    attention?: boolean;
    onClick?: () => void;
};
type OwnedProjectGroups = Record<ProjectFilter, Project[]>;
type SortOption = {
    value: ProjectSort;
    label: string;
};
export type WorkProject = Project & {
    projectAllocatStatus: ProjectAllocatStatus;
    invitedAt?: string;
    respondedAt?: string | null;
};
type ProjectSearchGroup =
    | {
          key: string;
          label: string;
          kind: "projects";
          projects: Project[];
      }
    | {
          key: string;
          label: string;
          kind: "invitations";
          projects: WorkProject[];
      };
/* =========================================================
   CONSTANTS
========================================================= */
const CLOSED_PROJECT_STATUSES = new Set(["closed", "complete", "completed"]);
const CANCELLED_PROJECT_STATUSES = new Set(["cancelled", "canceled"]);
const PAUSED_PROJECT_STATUSES = new Set(["paused", "onhold"]);
const SORT_OPTIONS: SortOption[] = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "title-asc", label: "Title A–Z" },
    { value: "title-desc", label: "Title Z–A" },
];
/* =========================================================
   THEME — dashboard accents and semantic status tokens
========================================================= */
// Local theme tokens keep the workspace aligned with the landing page without
// changing the selected account theme or the appearance of other routes.
const projectsPageSurface = [
    "min-h-screen bg-background text-foreground",
    "dark:[--background:#101719] dark:[--foreground:#f5f6f0]",
    "dark:[--card:#182225] dark:[--card-foreground:#f5f6f0]",
    "dark:[--surface-1:#121b1e] dark:[--surface-2:#1b272a] dark:[--surface-3:#263337]",
    "dark:[--border:#344044] dark:[--muted-foreground:#a1aeac]",
].join(" ");
const primaryActionButton = [
    "border border-transparent bg-brand-secondary-highlight text-primary-foreground",
    "hover:bg-brand-secondary-highlight hover:text-primary-foreground",
    "dark:bg-secondary dark:text-secondary-foreground",
    "dark:hover:bg-secondary dark:hover:text-secondary-foreground",
    "transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-ring/35",
    "motion-reduce:transition-none",
].join(" ");
const secondaryActionButton = [
    "border-border/65 bg-transparent text-foreground",
    "hover:bg-surface-3 hover:text-foreground",
    "transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/35",
    "motion-reduce:transition-none",
].join(" ");
const softIconSurface = [
    "text-brand-secondary-highlight dark:text-secondary",
].join(" ");
const focusStyle = [
    "focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring/30",
].join(" ");
/* =========================================================
   PAGE ENTRY
   Remount local project state when the account changes.
========================================================= */
function Projects() {
    const { user } = useAuth();
    if (!user?.userId) return <WorkspaceLoading />;
    return (
        <MotionConfig reducedMotion="user">
            <ProjectsPage key={user.userId + ":" + Boolean(user.isAllocat)} />
        </MotionConfig>
    );
}
/* =========================================================
   PAGE
========================================================= */
function ProjectsPage() {
    const { user } = useAuth();
    const [workspaceSection, setWorkspaceSection] =
        useState<WorkspaceSection>("projects");
    const [view, setView] = useState<ProjectView>("grid");
    const [filter, setFilter] = useState<ProjectFilter>("active");
    const [workFilter, setWorkFilter] = useState<WorkFilter>("active");
    const [sort, setSort] = useState<ProjectSort>("newest");
    const [search, setSearch] = useState("");
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [workProjects, setWorkProjects] = useState<WorkProject[]>([]);
    const [workLoading, setWorkLoading] = useState(Boolean(user?.isAllocat));
    const [workLoaded, setWorkLoaded] = useState(false);
    const [workError, setWorkError] = useState<string | null>(null);
    const mountedRef = useRef(false);
    const projectsRequestRef = useRef(0);
    const workRequestRef = useRef(0);
    const respondingIdsRef = useRef(new Set<string>());
    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            projectsRequestRef.current += 1;
            workRequestRef.current += 1;
        };
    }, []);
    /* LOAD OWN PROJECTS */
    const fetchProjects = useCallback(async () => {
        if (!mountedRef.current) return;
        const request = ++projectsRequestRef.current;
        setLoading(true);
        setError(false);
        try {
            const response = await api.get<Project[]>("/projects/mine", {
                withCredentials: true,
            });
            if (!mountedRef.current || request !== projectsRequestRef.current)
                return;
            if (!Array.isArray(response.data))
                throw new Error("Invalid projects response.");
            setProjects(response.data);
        } catch {
            if (mountedRef.current && request === projectsRequestRef.current)
                setError(true);
        } finally {
            if (mountedRef.current && request === projectsRequestRef.current)
                setLoading(false);
        }
    }, []);
    /* LOAD ALLOCAT WORK */
    const fetchWorkProjects = useCallback(
        async ({
            notifyOnError = false,
        }: {
            notifyOnError?: boolean;
        } = {}) => {
            if (!user?.isAllocat || !mountedRef.current) return;
            const request = ++workRequestRef.current;
            setWorkLoading(true);
            setWorkError(null);
            try {
                const response = await api.get<WorkProject[]>(
                    "/allocats/me/projects",
                    {
                        withCredentials: true,
                    },
                );
                if (!mountedRef.current || request !== workRequestRef.current)
                    return;
                if (!Array.isArray(response.data))
                    throw new Error("Invalid client work response.");
                setWorkProjects(response.data);
                setWorkLoaded(true);
            } catch {
                if (!mountedRef.current || request !== workRequestRef.current)
                    return;
                setWorkError("Your client work could not be loaded.");
                if (notifyOnError) toast.error("We could not load your work.");
            } finally {
                if (mountedRef.current && request === workRequestRef.current)
                    setWorkLoading(false);
            }
        },
        [user?.isAllocat],
    );
    useEffect(() => {
        void fetchProjects();
    }, [fetchProjects]);
    useEffect(() => {
        if (user?.isAllocat) void fetchWorkProjects();
    }, [user?.isAllocat, fetchWorkProjects]);
    useEffect(() => {
        const cancelled = (event: Event) => {
            const project = (event as CustomEvent<Project>).detail;
            if (
                !project ||
                typeof project.id !== "string" ||
                project.status !== "cancelled"
            )
                return;
            projectsRequestRef.current += 1;
            setProjects((current) =>
                current.map((item) =>
                    item.id === project.id ? { ...item, ...project } : item,
                ),
            );
            setWorkProjects((current) =>
                current.map((item) =>
                    item.id === project.id ? { ...item, ...project } : item,
                ),
            );
            if (user?.isAllocat) void fetchWorkProjects();
        };
        const left = (event: Event) => {
            const detail = (event as CustomEvent<{ projectId: string }>).detail;
            if (!detail || typeof detail.projectId !== "string") return;
            workRequestRef.current += 1;
            setWorkProjects((current) =>
                current.filter((item) => item.id !== detail.projectId),
            );
            if (user?.isAllocat) void fetchWorkProjects();
        };
        window.addEventListener("allocatr:project-cancelled", cancelled);
        window.addEventListener("allocatr:project-left", left);
        return () => {
            window.removeEventListener("allocatr:project-cancelled", cancelled);
            window.removeEventListener("allocatr:project-left", left);
        };
    }, [fetchWorkProjects, user?.isAllocat]);
    /* PROJECT UPDATES */
    const handleOwnedProjectUpdated = useCallback((updated: Project) => {
        setProjects((current) =>
            current.map((project) =>
                project.id === updated.id
                    ? { ...project, ...updated }
                    : project,
            ),
        );
    }, []);
    const handleWorkProjectUpdated = useCallback((updated: Project) => {
        setWorkProjects((current) =>
            current.map((project) =>
                project.id === updated.id
                    ? { ...project, ...updated }
                    : project,
            ),
        );
    }, []);
    function changeSection(section: WorkspaceSection) {
        setWorkspaceSection(section);
        setSearch("");
    }
    /* OWN PROJECT CLASSIFICATION */
    const ownedProjectGroups = useMemo<OwnedProjectGroups>(() => {
        const groups: OwnedProjectGroups = {
            active: [],
            pending: [],
            closed: [],
            cancelled: [],
        };
        for (const project of projects) {
            const status = normalizeProjectStatus(project.status);
            if (CANCELLED_PROJECT_STATUSES.has(status))
                groups.cancelled.push(project);
            else if (CLOSED_PROJECT_STATUSES.has(status))
                groups.closed.push(project);
            else if (PAUSED_PROJECT_STATUSES.has(status))
                groups.pending.push(project);
            else if (
                status === "active" ||
                status === "completionrequested" ||
                project.hasAcceptedAllocat === true
            )
                groups.active.push(project);
            else groups.pending.push(project);
        }
        return groups;
    }, [projects]);
    const activeProjects = ownedProjectGroups.active;
    const pendingProjects = ownedProjectGroups.pending;
    const closedProjects = ownedProjectGroups.closed;
    const cancelledProjects = ownedProjectGroups.cancelled;
    const completionRequests = useMemo(
        () =>
            projects.filter(
                (project) =>
                    normalizeProjectStatus(project.status) ===
                    "completionrequested",
            ),
        [projects],
    );
    const selectedProjects = ownedProjectGroups[filter];
    const visibleProjects = useMemo(
        () => sortProjectItems(selectedProjects, sort),
        [selectedProjects, sort],
    );
    /* ALLOCAT WORK CLASSIFICATION */
    const invitations = useMemo(
        () =>
            workProjects.filter(
                (project) =>
                    normalizeProjectStatus(project.projectAllocatStatus) ===
                    "invited",
            ),
        [workProjects],
    );
    const activeWork = useMemo(
        () =>
            workProjects.filter(
                (project) =>
                    normalizeProjectStatus(project.projectAllocatStatus) ===
                        "accepted" &&
                    !CLOSED_PROJECT_STATUSES.has(
                        normalizeProjectStatus(project.status),
                    ) &&
                    !CANCELLED_PROJECT_STATUSES.has(
                        normalizeProjectStatus(project.status),
                    ),
            ),
        [workProjects],
    );
    const completedWork = useMemo(
        () =>
            workProjects.filter(
                (project) =>
                    normalizeProjectStatus(project.projectAllocatStatus) ===
                        "accepted" &&
                    CLOSED_PROJECT_STATUSES.has(
                        normalizeProjectStatus(project.status),
                    ),
            ),
        [workProjects],
    );
    const cancelledWork = useMemo(
        () =>
            workProjects.filter(
                (project) =>
                    normalizeProjectStatus(project.projectAllocatStatus) ===
                        "accepted" &&
                    CANCELLED_PROJECT_STATUSES.has(
                        normalizeProjectStatus(project.status),
                    ),
            ),
        [workProjects],
    );
    const selectedWork =
        workFilter === "invitations"
            ? invitations
            : workFilter === "completed"
              ? completedWork
              : workFilter === "cancelled"
                ? cancelledWork
                : activeWork;
    const visibleWork = useMemo(
        () => sortProjectItems(selectedWork, sort),
        [selectedWork, sort],
    );
    /* SEARCH ALL STATUSES WITHIN THE SELECTED WORKSPACE SECTION */
    const searchGroups = useMemo<ProjectSearchGroup[]>(() => {
        if (!search.trim()) return [];
        function findMatches<T extends Project>(items: T[]): T[] {
            return sortProjectItems(
                items.filter((project) =>
                    matchesProjectSearch(project, search),
                ),
                sort,
            );
        }
        const groups: ProjectSearchGroup[] =
            workspaceSection === "projects"
                ? [
                      {
                          key: "owned-active",
                          label: "Active",
                          kind: "projects",
                          projects: findMatches(ownedProjectGroups.active),
                      },
                      {
                          key: "owned-pending",
                          label: "Pending",
                          kind: "projects",
                          projects: findMatches(ownedProjectGroups.pending),
                      },
                      {
                          key: "owned-completed",
                          label: "Completed",
                          kind: "projects",
                          projects: findMatches(ownedProjectGroups.closed),
                      },
                      {
                          key: "owned-cancelled",
                          label: "Cancelled",
                          kind: "projects",
                          projects: findMatches(ownedProjectGroups.cancelled),
                      },
                  ]
                : [
                      {
                          key: "work-active",
                          label: "Active work",
                          kind: "projects",
                          projects: findMatches(activeWork),
                      },
                      {
                          key: "work-invitations",
                          label: "Invitations",
                          kind: "invitations",
                          projects: findMatches(invitations),
                      },
                      {
                          key: "work-completed",
                          label: "Completed work",
                          kind: "projects",
                          projects: findMatches(completedWork),
                      },
                      {
                          key: "work-cancelled",
                          label: "Cancelled work",
                          kind: "projects",
                          projects: findMatches(cancelledWork),
                      },
                  ];
        return groups.filter((group) => group.projects.length > 0);
    }, [
        workspaceSection,
        search,
        sort,
        ownedProjectGroups,
        activeWork,
        invitations,
        completedWork,
        cancelledWork,
    ]);
    /* INVITATION RESPONSES */
    async function respondToInvitation(
        projectId: string,
        action: InvitationAction,
    ): Promise<boolean> {
        if (respondingIdsRef.current.has(projectId)) return false;
        respondingIdsRef.current.add(projectId);
        try {
            await api.patch(
                "/projects/" + projectId + "/allocats/invite/" + action,
                {},
                { withCredentials: true },
            );
        } catch {
            respondingIdsRef.current.delete(projectId);
            if (mountedRef.current) {
                toast.error(
                    action === "accept"
                        ? "The invitation could not be accepted."
                        : "The invitation could not be declined.",
                );
            }
            return false;
        }
        respondingIdsRef.current.delete(projectId);
        if (!mountedRef.current) return false;
        // Invalidate reads started before this mutation so they cannot restore
        // an invitation that has already been accepted or declined.
        workRequestRef.current += 1;
        if (action === "accept") {
            setWorkProjects((current) =>
                current.map((project) =>
                    project.id === projectId
                        ? {
                              ...project,
                              projectAllocatStatus: "Accepted",
                              respondedAt: new Date().toISOString(),
                          }
                        : project,
                ),
            );
            toast.success("Project invitation accepted.");
        } else {
            setWorkProjects((current) =>
                current.filter((project) => project.id !== projectId),
            );
            toast.success("Project invitation declined.");
        }
        void fetchWorkProjects();
        return true;
    }
    /* PAGE STATE */
    if (loading) return <WorkspaceLoading />;
    if (error) return <WorkspaceError onRetry={fetchProjects} />;
    const firstName = user?.fullName?.trim().split(/\s+/)[0] || "";
    const showNewClientState = projects.length === 0 && !user?.isAllocat;
    const isWorkSection = workspaceSection === "work";
    const isInvitationSection = isWorkSection && workFilter === "invitations";
    const searchActive = Boolean(search.trim());
    const workCount =
        invitations.length +
        activeWork.length +
        completedWork.length +
        cancelledWork.length;
    const currentCount = isWorkSection ? workCount : projects.length;
    const visibleCount = searchGroups.reduce(
        (total, group) => total + group.projects.length,
        0,
    );
    const summaryItems: SummaryItem[] = !isWorkSection
        ? [
              {
                  label: "Active",
                  value: activeProjects.length,
                  icon: CircleDotIcon,
                  emphasis: "primary",
                  active: filter === "active",
                  attention: completionRequests.length > 0,
                  onClick: () => setFilter("active"),
              },
              {
                  label: "Pending",
                  value: pendingProjects.length,
                  icon: Clock3Icon,
                  emphasis: "warning",
                  active: filter === "pending",
                  attention: pendingProjects.length > 0,
                  onClick: () => setFilter("pending"),
              },
              {
                  label: "Completed",
                  value: closedProjects.length,
                  icon: CheckCircle2Icon,
                  emphasis: "success",
                  active: filter === "closed",
                  onClick: () => setFilter("closed"),
              },
              {
                  label: "Cancelled",
                  value: cancelledProjects.length,
                  icon: BanIcon,
                  emphasis: "danger",
                  active: filter === "cancelled",
                  onClick: () => setFilter("cancelled"),
              },
          ]
        : [
              {
                  label: "Invitations",
                  value: invitations.length,
                  icon: InboxIcon,
                  emphasis: "warning",
                  active: workFilter === "invitations",
                  attention: invitations.length > 0,
                  onClick: () => setWorkFilter("invitations"),
              },
              {
                  label: "Active",
                  value: activeWork.length,
                  icon: BriefcaseBusinessIcon,
                  emphasis: "primary",
                  active: workFilter === "active",
                  onClick: () => setWorkFilter("active"),
              },
              {
                  label: "Completed",
                  value: completedWork.length,
                  icon: CheckCircle2Icon,
                  emphasis: "success",
                  active: workFilter === "completed",
                  onClick: () => setWorkFilter("completed"),
              },
              {
                  label: "Cancelled",
                  value: cancelledWork.length,
                  icon: BanIcon,
                  emphasis: "danger",
                  active: workFilter === "cancelled",
                  onClick: () => setWorkFilter("cancelled"),
              },
          ];
    const sectionTitle =
        !isWorkSection && filter === "cancelled"
            ? "Cancelled projects"
            : isWorkSection && workFilter === "cancelled"
              ? "Cancelled work"
              : !isWorkSection
                ? filter === "pending"
                    ? "Pending projects"
                    : filter === "closed"
                      ? "Completed projects"
                      : "Active projects"
                : workFilter === "invitations"
                  ? "Invitations"
                  : workFilter === "completed"
                    ? "Completed work"
                    : "Active work";
    const sectionDescription =
        (!isWorkSection && filter === "cancelled") ||
        (isWorkSection && workFilter === "cancelled")
            ? "Cancelled projects remain available for history and discussion."
            : !isWorkSection
              ? filter === "pending"
                  ? "Projects waiting for an Allocat or the next step."
                  : filter === "closed"
                    ? "Your completed and closed projects."
                    : "The projects currently moving through your workspace."
              : workFilter === "invitations"
                ? "Projects clients have invited you to join."
                : workFilter === "completed"
                  ? "Your completed and closed client projects."
                  : "The client work currently on your plate.";
    return (
        <div className={projectsPageSurface}>
            <WorkspaceHeader />
            {showNewClientState ? (
                <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
                    <NewClientWelcome firstName={firstName} />
                </main>
            ) : (
                <main className="mx-auto w-full max-w-[1600px] px-5 pb-24 pt-6 sm:px-8 sm:pt-8 lg:px-12 xl:pb-16">
                    <WorkspaceMasthead firstName={firstName} />
                    <div className="mt-7 grid min-w-0 items-start gap-7 sm:mt-8 xl:grid-cols-[minmax(0,1fr)_272px] xl:gap-8">
                        <div
                            role="region"
                            aria-label="Projects workspace"
                            tabIndex={0}
                            className={"min-w-0 " + focusStyle}
                        >
                            <WorkspaceOverview
                                isAllocat={Boolean(user?.isAllocat)}
                                workspaceSection={workspaceSection}
                                onSectionChange={changeSection}
                                invitationCount={invitations.length}
                                items={summaryItems}
                                onClearSearch={() => setSearch("")}
                            >
                                <motion.section
                                    className="mt-6 min-w-0 sm:mt-7"
                                    initial={{ opacity: 0, y: 7 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        delay: 0.04,
                                        duration: 0.3,
                                        ease: "easeOut",
                                    }}
                                >
                                    <div className="min-w-0">
                                        <h2 className="text-lg font-medium leading-snug tracking-[-0.025em] text-foreground sm:text-xl">
                                            {sectionTitle}
                                        </h2>
                                        <p className="mt-2 max-w-2xl text-[0.8125rem] leading-5 text-muted-foreground">
                                            {sectionDescription}
                                        </p>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                                        <ProjectSearch
                                            value={search}
                                            onChange={setSearch}
                                            placeholder={
                                                isWorkSection
                                                    ? "Search all client work"
                                                    : "Search all projects"
                                            }
                                        />
                                        {(!isInvitationSection ||
                                            searchActive) && (
                                            <ProjectControls
                                                sort={sort}
                                                setSort={setSort}
                                                view={view}
                                                setView={setView}
                                            />
                                        )}
                                    </div>
                                    {searchActive &&
                                        (!isWorkSection || workLoaded) && (
                                            <p
                                                role="status"
                                                aria-live="polite"
                                                aria-atomic="true"
                                                className="mt-3 text-xs leading-5 text-muted-foreground"
                                            >
                                                {visibleCount} of {currentCount}{" "}
                                                {isWorkSection
                                                    ? "client projects"
                                                    : "projects"}{" "}
                                                found across all statuses
                                            </p>
                                        )}
                                    {!isWorkSection &&
                                        (searchActive ? (
                                            <ProjectSearchResults
                                                groups={searchGroups}
                                                view={view}
                                                onClearSearch={() =>
                                                    setSearch("")
                                                }
                                                onProjectUpdated={
                                                    handleOwnedProjectUpdated
                                                }
                                                onRespond={respondToInvitation}
                                            />
                                        ) : (
                                            <ProjectResults
                                                projects={visibleProjects}
                                                view={view}
                                                emptyLabel={
                                                    filter === "closed"
                                                        ? "completed"
                                                        : filter
                                                }
                                                onProjectUpdated={
                                                    handleOwnedProjectUpdated
                                                }
                                            />
                                        ))}

                                    {isWorkSection && user?.isAllocat && (
                                        <>
                                            {workLoading && !workLoaded ? (
                                                <WorkSectionLoading />
                                            ) : workError && !workLoaded ? (
                                                <WorkLoadError
                                                    onRetry={() =>
                                                        void fetchWorkProjects({
                                                            notifyOnError: true,
                                                        })
                                                    }
                                                />
                                            ) : (
                                                <>
                                                    {workError &&
                                                        workLoaded && (
                                                            <div
                                                                role="alert"
                                                                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/35 bg-surface-2 px-4 py-3 dark:border-border/35"
                                                            >
                                                                <p className="text-xs leading-5 text-muted-foreground">
                                                                    Your work
                                                                    could not be
                                                                    refreshed.
                                                                    Your last
                                                                    loaded
                                                                    projects are
                                                                    still shown.
                                                                </p>
                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        workLoading
                                                                    }
                                                                    onClick={() =>
                                                                        void fetchWorkProjects(
                                                                            {
                                                                                notifyOnError: true,
                                                                            },
                                                                        )
                                                                    }
                                                                    className={
                                                                        "rounded text-xs font-medium text-brand-secondary-highlight disabled:opacity-50 dark:text-secondary " +
                                                                        focusStyle
                                                                    }
                                                                >
                                                                    Try again
                                                                </button>
                                                            </div>
                                                        )}

                                                    {searchActive ? (
                                                        <ProjectSearchResults
                                                            groups={
                                                                searchGroups
                                                            }
                                                            view={view}
                                                            onClearSearch={() =>
                                                                setSearch("")
                                                            }
                                                            onProjectUpdated={
                                                                handleWorkProjectUpdated
                                                            }
                                                            onRespond={
                                                                respondToInvitation
                                                            }
                                                        />
                                                    ) : isInvitationSection ? (
                                                        visibleWork.length >
                                                        0 ? (
                                                            <div className="mt-6 grid gap-3">
                                                                {visibleWork.map(
                                                                    (
                                                                        project,
                                                                    ) => (
                                                                        <InvitationCard
                                                                            key={
                                                                                project.id
                                                                            }
                                                                            project={
                                                                                project
                                                                            }
                                                                            onRespond={(
                                                                                action,
                                                                            ) =>
                                                                                respondToInvitation(
                                                                                    project.id,
                                                                                    action,
                                                                                )
                                                                            }
                                                                        />
                                                                    ),
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <EmptyCollection
                                                                title="No invitations"
                                                                description="New project invitations will appear here when a client invites you to join their work."
                                                                icon={InboxIcon}
                                                            />
                                                        )
                                                    ) : visibleWork.length >
                                                      0 ? (
                                                        <ProjectGrid
                                                            projects={
                                                                visibleWork
                                                            }
                                                            view={view}
                                                            onProjectUpdated={
                                                                handleWorkProjectUpdated
                                                            }
                                                        />
                                                    ) : (
                                                        <EmptyCollection
                                                            title={
                                                                workFilter ===
                                                                "cancelled"
                                                                    ? "No cancelled work"
                                                                    : workFilter ===
                                                                        "completed"
                                                                      ? "No completed work"
                                                                      : "No active work"
                                                            }
                                                            description={
                                                                workFilter ===
                                                                "cancelled"
                                                                    ? "Cancelled client projects will appear here."
                                                                    : workFilter ===
                                                                        "completed"
                                                                      ? "Completed and closed client projects will appear here."
                                                                      : "Projects you accept from clients will appear here."
                                                            }
                                                            icon={
                                                                BriefcaseBusinessIcon
                                                            }
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </>
                                    )}
                                </motion.section>
                            </WorkspaceOverview>
                        </div>
                        <div className="min-w-0 xl:[&>[role=region]]:h-auto xl:[&>[role=region]]:max-h-none xl:[&>[role=region]]:pt-0">
                            <WorkspaceDiscoverySidebar
                                excludeUserId={user?.userId}
                            />
                        </div>
                    </div>
                </main>
            )}
        </div>
    );
}
/* =========================================================
   HEADER
========================================================= */
function WorkspaceHeader() {
    return (
        <header className="sticky top-0 z-50 shrink-0 border-b border-border/50 bg-background">
            <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-7 lg:px-11">
                <DashboardMainNav />
            </div>
        </header>
    );
}
/* =========================================================
   PROJECT SEARCH
========================================================= */
function ProjectSearch({
    value,
    onChange,
    placeholder,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <div className="flex min-h-10 w-full min-w-0 items-center gap-2.5 rounded-lg border border-border/60 bg-card px-4 transition-[border-color,box-shadow] duration-150 focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/15 motion-reduce:transition-none sm:w-auto sm:flex-1 sm:basis-56 sm:max-w-md">
            <SearchIcon
                size={14}
                aria-hidden="true"
                className="shrink-0 text-muted-foreground"
            />
            <input
                ref={inputRef}
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Escape" && value) {
                        event.preventDefault();
                        onChange("");
                    }
                }}
                placeholder={placeholder}
                aria-label={placeholder}
                autoComplete="off"
                className="h-10 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/65 sm:text-xs [&::-webkit-search-cancel-button]:appearance-none"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => {
                        onChange("");
                        inputRef.current?.focus();
                    }}
                    aria-label="Clear project search"
                    className={
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground " +
                        focusStyle
                    }
                >
                    <XIcon size={13} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
/* =========================================================
   NEW CLIENT WELCOME
========================================================= */
function NewClientWelcome({ firstName }: { firstName: string }) {
    return (
        <div className="w-full">
            <WorkspaceMasthead firstName={firstName} showActions={false} />
            <motion.section
                aria-label="Getting started"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="mt-8 max-w-2xl"
            >
                <span
                    className={
                        "flex h-10 w-10 items-center justify-center rounded-lg " +
                        softIconSurface
                    }
                >
                    <SparklesIcon size={16} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-medium leading-snug tracking-[-0.025em] text-foreground/90 sm:text-xl">
                    What would you like to do first?
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                    Create a project if you already know what needs to be done,
                    or discover Allocats and find the right person first.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <Button
                        asChild
                        className={
                            "h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                            primaryActionButton
                        }
                    >
                        <Link to="/projects/new">
                            <PlusIcon
                                size={14}
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Create a project
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className={
                            "h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                            secondaryActionButton
                        }
                    >
                        <Link to="/discover">
                            <SearchIcon size={14} aria-hidden="true" />
                            Discover Allocats
                        </Link>
                    </Button>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                    You can do either at any time.
                </p>
            </motion.section>
        </div>
    );
}
/* =========================================================
   WORKSPACE OVERVIEW
========================================================= */
function WorkspaceMasthead({
    firstName,
    showActions = true,
}: {
    firstName: string;
    showActions?: boolean;
}) {
    return (
        <motion.section
            aria-label="Workspace overview"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
            <div className="min-w-0">
                <p className="flex items-center gap-2.5 text-[0.625rem] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <span
                        aria-hidden="true"
                        className="h-px w-5 bg-brand-secondary-highlight dark:bg-secondary"
                    />
                    Your Allocatr workspace
                </p>
                <h1 className="mt-3 max-w-3xl break-words text-[1.75rem] font-medium leading-tight tracking-[-0.04em] text-foreground sm:text-[2rem]">
                    Let’s get to work{firstName ? ", " : "."}
                    {firstName && (
                        <span className="[font-family:Georgia,serif] font-normal italic text-brand-secondary-highlight dark:text-secondary">
                            {firstName}.
                        </span>
                    )}
                </h1>
            </div>
            {showActions && (
                <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:pb-1">
                    <Button
                        asChild
                        className={
                            "h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                            primaryActionButton
                        }
                    >
                        <Link to="/projects/new" aria-label="New project">
                            <PlusIcon
                                size={14}
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            New project
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className={
                            "h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                            secondaryActionButton
                        }
                    >
                        <Link to="/discover" aria-label="Discover Allocats">
                            Discover Allocats
                        </Link>
                    </Button>
                </div>
            )}
        </motion.section>
    );
}
function WorkspaceOverview({
    isAllocat,
    workspaceSection,
    onSectionChange,
    invitationCount,
    items,
    onClearSearch,
    children,
}: {
    isAllocat: boolean;
    workspaceSection: WorkspaceSection;
    onSectionChange: (section: WorkspaceSection) => void;
    invitationCount: number;
    items: SummaryItem[];
    onClearSearch: () => void;
    children: ReactNode;
}) {
    const cancelledItem = items.find((item) => item.label === "Cancelled");
    const primaryItems = items.filter((item) => item.label !== "Cancelled");
    const cancelledLabel =
        workspaceSection === "work" ? "Cancelled work" : "Cancelled projects";
    return (
        <section aria-label="Project summary" className="min-w-0">
            <div className="flex min-w-0 items-end justify-between gap-3 border-b border-border/60">
                <h2
                    className={
                        isAllocat
                            ? "sr-only"
                            : "pb-4 text-base font-medium text-foreground"
                    }
                >
                    {workspaceSection === "work"
                        ? "Work overview"
                        : "Project overview"}
                </h2>
                {isAllocat && (
                    <div
                        role="tablist"
                        aria-label="Workspace section"
                        className="inline-flex min-w-0 max-w-full items-center gap-5 sm:gap-6"
                        onKeyDown={(event) => {
                            if (event.altKey || event.ctrlKey || event.metaKey)
                                return;
                            if (
                                ![
                                    "ArrowLeft",
                                    "ArrowRight",
                                    "Home",
                                    "End",
                                ].includes(event.key)
                            )
                                return;
                            event.preventDefault();
                            const tabs = Array.from(
                                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                                    '[role="tab"]',
                                ),
                            );
                            const index = tabs.findIndex(
                                (tab) => tab === document.activeElement,
                            );
                            const nextIndex =
                                event.key === "Home"
                                    ? 0
                                    : event.key === "End"
                                      ? tabs.length - 1
                                      : (index +
                                            (event.key === "ArrowRight"
                                                ? 1
                                                : -1) +
                                            tabs.length) %
                                        tabs.length;
                            tabs[nextIndex]?.focus();
                            tabs[nextIndex]?.click();
                        }}
                    >
                        <WorkspaceTab
                            section="projects"
                            active={workspaceSection === "projects"}
                            onClick={() => onSectionChange("projects")}
                            label="My projects"
                        />
                        <WorkspaceTab
                            section="work"
                            active={workspaceSection === "work"}
                            onClick={() => onSectionChange("work")}
                            label="My work"
                            attention={invitationCount > 0}
                        />
                    </div>
                )}
                <div className="shrink-0 pb-1">
                    {cancelledItem && (
                        <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label={
                                        workspaceSection === "work"
                                            ? "More work options"
                                            : "More project options"
                                    }
                                    title={
                                        cancelledItem.active
                                            ? `Viewing ${cancelledLabel.toLowerCase()}`
                                            : "More views"
                                    }
                                    className={[
                                        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors sm:h-9 sm:w-9",
                                        cancelledItem.active
                                            ? "bg-surface-2 text-brand-secondary-highlight dark:bg-card dark:text-secondary"
                                            : "text-muted-foreground hover:bg-surface-2 hover:text-foreground dark:hover:bg-surface-3",
                                        focusStyle,
                                    ].join(" ")}
                                >
                                    <MoreHorizontalIcon
                                        size={17}
                                        aria-hidden="true"
                                    />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                sideOffset={6}
                                collisionPadding={16}
                                className="z-[150] min-w-56 rounded-xl border border-border/35 bg-popover p-1.5 text-popover-foreground shadow-sm"
                            >
                                <DropdownMenuItem
                                    role="menuitemradio"
                                    aria-checked={Boolean(cancelledItem.active)}
                                    onSelect={() => {
                                        cancelledItem.onClick?.();
                                        onClearSearch();
                                    }}
                                    className="min-h-9 gap-3 rounded-lg px-3 py-2 text-xs font-medium outline-none focus:bg-surface-3"
                                >
                                    <BanIcon
                                        size={14}
                                        aria-hidden="true"
                                        className="text-muted-foreground"
                                    />
                                    <span className="flex-1">
                                        {cancelledLabel}
                                    </span>
                                    <span className="text-xs tabular-nums text-muted-foreground">
                                        {cancelledItem.value}
                                    </span>
                                    {cancelledItem.active && (
                                        <CheckIcon
                                            size={13}
                                            aria-hidden="true"
                                            className="text-brand-secondary-highlight dark:text-secondary"
                                        />
                                    )}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>
            <div
                id={`workspace-${workspaceSection}-panel`}
                role={isAllocat ? "tabpanel" : undefined}
                aria-labelledby={
                    isAllocat ? `workspace-${workspaceSection}-tab` : undefined
                }
                className="min-w-0 pt-4"
            >
                <div
                    role="group"
                    aria-label="Filter by status"
                    className="grid w-full min-w-0 max-w-[600px] grid-cols-3 gap-2.5 sm:gap-3"
                >
                    {primaryItems.map((item) => (
                        <WorkspaceMetric
                            key={item.label}
                            item={item}
                            onClearSearch={onClearSearch}
                        />
                    ))}
                </div>
                {children}
            </div>
        </section>
    );
}
function WorkspaceMetric({
    item,
    onClearSearch,
}: {
    item: SummaryItem;
    onClearSearch: () => void;
}) {
    const Icon = item.icon;
    const appearance = getMetricAppearance(item.emphasis);
    return (
        <button
            type="button"
            onClick={() => {
                item.onClick?.();
                onClearSearch();
            }}
            aria-pressed={item.active}
            aria-label={item.label + ": " + item.value}
            title={item.label}
            className={[
                "group relative isolate flex min-h-[108px] min-w-0 flex-col justify-between rounded-lg px-3.5 pb-3.5 pt-6 text-left transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[120px] sm:px-4 sm:pb-4 sm:pt-7",
                appearance.ink,
                focusStyle,
                "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            ].join(" ")}
        >
            <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 200 120"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
            >
                <path
                    d="M11 1H67Q72 1 75 5L84 14H189Q199 14 199 24V109Q199 119 189 119H11Q1 119 1 109V11Q1 1 11 1Z"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                    className={[
                        appearance.surface,
                        item.active
                            ? "stroke-[#354643] dark:stroke-[#B3BDB6]"
                            : "stroke-transparent",
                    ].join(" ")}
                />
            </svg>
            <span className="flex w-full min-w-0 items-start justify-between gap-1.5">
                <span className="min-w-0 break-words text-xs font-medium leading-5">
                    {item.label}
                </span>
                <Icon
                    size={16}
                    className="hidden shrink-0 sm:block"
                    aria-hidden="true"
                />
            </span>
            <span className="mt-3 flex min-w-0 items-baseline gap-2 sm:gap-2.5">
                <span className="text-2xl font-medium leading-none tracking-[-0.04em] tabular-nums sm:text-[1.75rem]">
                    {item.value}
                </span>
                <span className="hidden text-[0.6875rem] min-[400px]:inline">
                    {item.value === 1 ? "project" : "projects"}
                </span>
                {item.attention && !item.active ? (
                    <AttentionDot className="self-center" inheritColor />
                ) : null}
            </span>
        </button>
    );
}
function WorkspaceTab({
    section,
    active,
    onClick,
    label,
    attention = false,
}: {
    section: WorkspaceSection;
    active: boolean;
    onClick: () => void;
    label: string;
    attention?: boolean;
}) {
    return (
        <button
            id={`workspace-${section}-tab`}
            type="button"
            role="tab"
            aria-label={
                attention && !active ? `${label}, new invitations` : label
            }
            aria-selected={active}
            aria-controls={`workspace-${section}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={onClick}
            className={[
                "relative inline-flex h-11 min-w-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-1 text-xs font-medium",
                "transition-colors duration-150 motion-reduce:transition-none",
                focusStyle,
                active
                    ? "text-brand-secondary-highlight dark:text-secondary"
                    : "text-muted-foreground hover:text-foreground/85 dark:hover:text-foreground",
            ].join(" ")}
        >
            <span>{label}</span>
            {attention && !active && <AttentionDot />}
            {active && (
                <motion.span
                    layoutId="workspace-active-tab"
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-secondary-highlight dark:bg-secondary"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
            )}
        </button>
    );
}
function AttentionDot({
    className = "",
    inheritColor = false,
}: {
    className?: string;
    inheritColor?: boolean;
}) {
    const fill = inheritColor
        ? "bg-current"
        : "bg-brand-secondary-highlight dark:bg-secondary";
    return (
        <span
            aria-hidden="true"
            className={"relative inline-flex h-1.5 w-1.5 shrink-0 " + className}
        >
            <span
                className={
                    "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden " +
                    fill
                }
            />
            <span
                className={
                    "relative inline-flex h-full w-full rounded-full " + fill
                }
            />
        </span>
    );
}
/* =========================================================
   SORT AND VIEW CONTROLS
========================================================= */
function ProjectControls({
    sort,
    setSort,
    view,
    setView,
}: {
    sort: ProjectSort;
    setSort: (value: ProjectSort) => void;
    view: ProjectView;
    setView: (value: ProjectView) => void;
}) {
    return (
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
            <SortDropdown
                value={sort}
                onChange={setSort}
                options={SORT_OPTIONS}
                label="Sort projects"
                appearance="studio"
            />
            <ViewModeToggle
                value={view}
                onChange={setView}
                label="Project layout"
                appearance="studio"
            />
        </div>
    );
}
/* =========================================================
   PROJECT RESULTS
========================================================= */
function ProjectSearchResults({
    groups,
    view,
    onClearSearch,
    onProjectUpdated,
    onRespond,
}: {
    groups: ProjectSearchGroup[];
    view: ProjectView;
    onClearSearch: () => void;
    onProjectUpdated: (project: Project) => void;
    onRespond: (
        projectId: string,
        action: InvitationAction,
    ) => Promise<boolean>;
}) {
    if (groups.length === 0)
        return <SearchEmptyState onClear={onClearSearch} />;
    return (
        <div className="mt-6 space-y-8">
            {groups.map((group) => (
                <section
                    key={group.key}
                    aria-label={"Search results in " + group.label}
                >
                    <div className="flex items-center gap-3">
                        <h3 className="shrink-0 text-xs font-medium text-muted-foreground">
                            Found in{" "}
                            <span className="font-medium text-foreground/85">
                                {group.label}
                            </span>
                        </h3>
                        <span className="shrink-0 rounded-md border border-border/35 bg-surface-2 px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground dark:border-border/35">
                            {group.projects.length}
                        </span>
                        <span
                            aria-hidden="true"
                            className="h-px min-w-0 flex-1 bg-border/60"
                        />
                    </div>
                    {group.kind === "invitations" ? (
                        <div className="mt-4 grid gap-3">
                            {group.projects.map((project) => (
                                <InvitationCard
                                    key={project.id}
                                    project={project}
                                    onRespond={(action) =>
                                        onRespond(project.id, action)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <ProjectGrid
                            projects={group.projects}
                            view={view}
                            onProjectUpdated={onProjectUpdated}
                            compactSpacing
                        />
                    )}
                </section>
            ))}
        </div>
    );
}
function ProjectResults({
    projects,
    view,
    emptyLabel,
    onProjectUpdated,
}: {
    projects: Project[];
    view: ProjectView;
    emptyLabel: string;
    onProjectUpdated: (project: Project) => void;
}) {
    if (projects.length === 0)
        return (
            <EmptyCollection
                title={"No " + emptyLabel + " projects"}
                description="Projects matching this status will appear here."
                icon={FolderOpenIcon}
            />
        );
    return (
        <ProjectGrid
            projects={projects}
            view={view}
            onProjectUpdated={onProjectUpdated}
        />
    );
}
function ProjectGrid<T extends Project>({
    projects,
    view,
    onProjectUpdated,
    compactSpacing = false,
}: {
    projects: T[];
    view: ProjectView;
    onProjectUpdated?: (project: Project) => void;
    compactSpacing?: boolean;
}) {
    return (
        <div
            className={[
                compactSpacing ? "mt-4" : "mt-5",
                view === "grid"
                    ? "grid min-w-0 gap-4 md:grid-cols-2 2xl:grid-cols-3"
                    : "flex min-w-0 flex-col gap-3",
            ].join(" ")}
        >
            {projects.map((project) =>
                view === "grid" ? (
                    <GridView
                        key={project.id}
                        project={project}
                        appearance="studio"
                        onProjectUpdated={onProjectUpdated}
                    />
                ) : (
                    <ListView
                        key={project.id}
                        project={project}
                        appearance="studio"
                        onProjectUpdated={onProjectUpdated}
                    />
                ),
            )}
        </div>
    );
}
/* =========================================================
   INVITATION CARD
========================================================= */
function InvitationCard({
    project,
    onRespond,
}: {
    project: WorkProject;
    onRespond: (action: InvitationAction) => Promise<boolean>;
}) {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [responding, setResponding] = useState<InvitationAction | null>(null);
    const busyRef = useRef(false);
    const mountedRef = useRef(false);
    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);
    async function respond(action: InvitationAction) {
        if (busyRef.current) return;
        busyRef.current = true;
        setResponding(action);
        try {
            const saved = await onRespond(action);
            if (saved && mountedRef.current) setDetailsOpen(false);
        } finally {
            busyRef.current = false;
            if (mountedRef.current) setResponding(null);
        }
    }
    return (
        <>
            <article className="relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
                <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-status-pending-foreground">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-2">
                                    <SendIcon size={11} aria-hidden="true" />
                                </span>
                                Project invitation
                            </span>
                            {project.invitedAt && (
                                <span className="text-xs text-muted-foreground/80">
                                    {formatShortDate(project.invitedAt)}
                                </span>
                            )}
                        </div>
                        <h2 className="mt-4 break-words text-base font-medium leading-tight tracking-[-0.02em] text-foreground/90 sm:text-lg dark:text-foreground">
                            {project.title}
                        </h2>
                        <p className="mt-2 line-clamp-2 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
                            {project.description ||
                                "No project description was provided."}
                        </p>
                        <button
                            type="button"
                            onClick={() => setDetailsOpen(true)}
                            className={
                                "mt-3 inline-flex min-h-9 items-center gap-2 rounded-md text-xs font-medium text-brand-secondary-highlight transition-opacity hover:opacity-75 dark:text-secondary " +
                                focusStyle
                            }
                        >
                            Review project
                        </button>
                    </div>
                    <InvitationActions
                        responding={responding}
                        onAccept={async () => {
                            setDetailsOpen(true);
                        }}
                        onDecline={() => respond("decline")}
                    />
                </div>
            </article>
            <ProjectInvitationDialog
                project={project}
                open={detailsOpen}
                onOpenChange={(nextOpen) => {
                    if (!busyRef.current) setDetailsOpen(nextOpen);
                }}
                responding={responding}
                onAccept={() => respond("accept")}
                onDecline={() => respond("decline")}
            />
        </>
    );
}
/* =========================================================
   LOADING, ERROR AND EMPTY STATES
========================================================= */
function WorkSectionLoading() {
    return (
        <section
            role="status"
            className="mt-6 flex min-h-[200px] items-center justify-center rounded-2xl border border-border/60 bg-card dark:border-border/60 dark:bg-card"
        >
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <LoaderCircleIcon
                    size={16}
                    aria-hidden="true"
                    className="animate-spin motion-reduce:animate-none"
                />
                Loading client work
            </div>
        </section>
    );
}
function WorkLoadError({ onRetry }: { onRetry: () => void }) {
    return (
        <section
            role="alert"
            className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-card p-6 sm:p-8 dark:border-border/60 dark:bg-card"
        >
            <div className="max-w-md">
                <span
                    className={
                        "flex h-10 w-10 items-center justify-center rounded-lg " +
                        softIconSurface
                    }
                >
                    <RefreshCwIcon size={17} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-medium tracking-[-0.02em] text-foreground/90 dark:text-foreground">
                    Your work could not be loaded.
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    We couldn't retrieve your client projects and invitations.
                </p>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onRetry}
                    className={
                        "mt-5 h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                        secondaryActionButton
                    }
                >
                    <RefreshCwIcon size={13} aria-hidden="true" />
                    Try again
                </Button>
            </div>
        </section>
    );
}
function SearchEmptyState({ onClear }: { onClear: () => void }) {
    return (
        <EmptyCollection
            title="No matching projects"
            description="No projects matched across any status. Try another name, project code or keyword."
            icon={SearchIcon}
            action={
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClear}
                    className={
                        "mt-5 h-10 rounded-lg px-4 text-xs font-medium shadow-none " +
                        secondaryActionButton
                    }
                >
                    <XIcon size={13} aria-hidden="true" />
                    Clear search
                </Button>
            }
        />
    );
}
function EmptyCollection({
    title,
    description,
    icon: Icon,
    action,
}: {
    title: string;
    description: string;
    icon: WorkspaceIcon;
    action?: ReactNode;
}) {
    return (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-card px-6 py-9 sm:px-8 sm:py-10 dark:border-border/60 dark:bg-card">
            <div className="max-w-md">
                <span
                    className={
                        "flex h-10 w-10 items-center justify-center rounded-lg " +
                        softIconSurface
                    }
                >
                    <Icon size={17} />
                </span>
                <h2 className="mt-5 text-lg font-medium tracking-[-0.02em] text-foreground/90 sm:text-xl dark:text-foreground">
                    {title}.
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {description}
                </p>
                {action}
            </div>
        </section>
    );
}
function WorkspaceLoading() {
    return (
        <div className={`${projectsPageSurface} flex flex-col`}>
            <WorkspaceHeader />
            <main className="container mx-auto flex flex-1 px-5 md:px-8">
                <LoadingState
                    label="Loading your workspace"
                    className="min-h-[calc(100vh-5rem)]"
                />
            </main>
        </div>
    );
}
function WorkspaceError({ onRetry }: { onRetry: () => Promise<void> }) {
    return (
        <div className={`${projectsPageSurface} flex flex-col`}>
            <WorkspaceHeader />
            <main className="container mx-auto flex flex-1 items-center px-5 py-20 md:px-8">
                <div className="max-w-lg">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-status-overdue-foreground">
                        <FolderOpenIcon size={20} aria-hidden="true" />
                    </span>
                    <h1 className="mt-6 text-3xl font-medium leading-tight tracking-[-0.03em] text-foreground/90 dark:text-foreground">
                        We could not load your workspace.
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        Something interrupted the connection. Try loading the
                        projects again.
                    </p>
                    <Button
                        type="button"
                        onClick={() => void onRetry()}
                        className={
                            "mt-7 h-11 rounded-lg px-6 font-medium shadow-none " +
                            primaryActionButton
                        }
                    >
                        <RefreshCwIcon size={15} aria-hidden="true" />
                        Try again
                    </Button>
                </div>
            </main>
        </div>
    );
}
/* =========================================================
   HELPERS
========================================================= */
function getMetricAppearance(emphasis?: SummaryItem["emphasis"]): {
    surface: string;
    ink: string;
} {
    if (emphasis === "danger")
        return {
            surface: "fill-[#896660] dark:fill-[#674E47]",
            ink: "text-white",
        };
    if (emphasis === "warning")
        return {
            surface: "fill-[#B98D55] dark:fill-[#DAA050]",
            ink: "text-white dark:text-[#172015]",
        };
    if (emphasis === "success")
        return {
            surface: "fill-[#63946B] dark:fill-[#5DBD3E]",
            ink: "text-white dark:text-[#172015]",
        };
    return {
        surface: "fill-[#3D6875] dark:fill-[#BEC238]",
        ink: "text-white dark:text-secondary-foreground",
    };
}
function normalizeProjectStatus(status?: string | null) {
    return String(status ?? "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]/g, "");
}
function matchesProjectSearch(project: Project, query: string) {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return true;
    const searchableText = [
        project.title,
        project.description ?? "",
        project.projectCode ?? "",
        project.category ?? "",
    ]
        .join(" ")
        .toLowerCase();
    return normalizedQuery
        .split(/\s+/)
        .every((term) => searchableText.includes(term));
}
function getProjectDateValue(project: Project) {
    if (!project.createdAt) return 0;
    const value = new Date(project.createdAt).getTime();
    return Number.isFinite(value) ? value : 0;
}
function sortProjectItems<T extends Project>(
    items: T[],
    sort: ProjectSort,
): T[] {
    return [...items].sort((first, second) => {
        if (sort === "oldest")
            return getProjectDateValue(first) - getProjectDateValue(second);
        if (sort === "title-asc")
            return first.title.localeCompare(second.title, undefined, {
                sensitivity: "base",
            });
        if (sort === "title-desc")
            return second.title.localeCompare(first.title, undefined, {
                sensitivity: "base",
            });
        return getProjectDateValue(second) - getProjectDateValue(first);
    });
}
function formatShortDate(value: string) {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    return new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}
export default Projects;
