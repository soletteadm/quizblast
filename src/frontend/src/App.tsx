import { AdminLayout } from "@/components/layout/AdminLayout";
import { PlayerLayout } from "@/components/layout/PlayerLayout";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { RoleProvider, useRoleContext } from "@/components/shared/RoleProvider";
import { getStoredTheme } from "@/components/shared/ThemeSwitcher";
import { Toaster } from "@/components/ui/sonner";
import {
  Navigate,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
} from "@tanstack/react-router";
import { Suspense, lazy, useEffect } from "react";

// Lazy-loaded pages
const QuestionnairesPage = lazy(() =>
  import("@/pages/admin/QuestionnairesPage").then((m) => ({
    default: m.QuestionnairesPage,
  })),
);
const NewQuestionnairePage = lazy(() =>
  import("@/pages/admin/NewQuestionnairePage").then((m) => ({
    default: m.NewQuestionnairePage,
  })),
);
const EditQuestionnairePage = lazy(() =>
  import("@/pages/admin/EditQuestionnairePage").then((m) => ({
    default: m.EditQuestionnairePage,
  })),
);
const SessionsPage = lazy(() =>
  import("@/pages/admin/SessionsPage").then((m) => ({
    default: m.SessionsPage,
  })),
);
const SessionDetailPage = lazy(() =>
  import("@/pages/admin/SessionDetailPage").then((m) => ({
    default: m.SessionDetailPage,
  })),
);
const UsersPage = lazy(() =>
  import("@/pages/admin/UsersPage").then((m) => ({ default: m.UsersPage })),
);
const SettingsPage = lazy(() =>
  import("@/pages/admin/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);
const ImagesPage = lazy(() =>
  import("@/pages/admin/ImagesPage").then((m) => ({
    default: m.ImagesPage,
  })),
);
const DebugPage = lazy(() =>
  import("@/pages/admin/DebugPage").then((m) => ({
    default: m.DebugPage,
  })),
);
const PlayerJoinPage = lazy(() =>
  import("@/pages/player/PlayerJoinPage").then((m) => ({
    default: m.PlayerJoinPage,
  })),
);
const PlayerGamePage = lazy(() =>
  import("@/pages/player/PlayerGamePage").then((m) => ({
    default: m.PlayerGamePage,
  })),
);
const MyResultsPage = lazy(() =>
  import("@/pages/player/MyResultsPage").then((m) => ({
    default: m.MyResultsPage,
  })),
);

// Loading fallback
function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

/**
 * Smart index redirect — waits for role to resolve before deciding where to go.
 * Admins land on /admin/questionnaires; everyone else lands on /play.
 */
function IndexRedirect() {
  // Uses the shared RoleProvider context — same resolution, no duplicate query.
  const { role, isResolved } = useRoleContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isResolved) return;
    if (role === "admin") {
      void navigate({ to: "/admin/questionnaires", replace: true });
    }
  }, [isResolved, role, navigate]);

  // While role is still resolving, show a spinner.
  if (!isResolved) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm font-medium">Loading QuizBlast…</p>
        </div>
      </div>
    );
  }

  // Role resolved — admins navigated via effect, non-admins go to /play.
  return <Navigate to="/play" />;
}

/**
 * AdminPostLoginRedirect — rendered inside /play for authenticated admins.
 * Pushes admins to /admin once role resolves.
 */
function AdminPostLoginRedirect() {
  const { role, isResolved } = useRoleContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (isResolved && role === "admin") {
      void navigate({ to: "/admin/questionnaires", replace: true });
    }
  }, [isResolved, role, navigate]);

  return null;
}

// Root route — wraps the entire app in RoleProvider (single role resolution)
const rootRoute = createRootRoute({
  component: () => {
    useEffect(() => {
      const theme = getStoredTheme();
      document.documentElement.setAttribute("data-theme", theme);
    }, []);
    return (
      <RoleProvider>
        <Outlet />
      </RoleProvider>
    );
  },
});

// / → smart role-aware redirect
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: IndexRedirect,
});

// Admin wrapper route — admin only (sessions, users, settings stay admin-gated)
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminLayout>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </AdminLayout>
    </ProtectedRoute>
  ),
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/",
  component: () => <Navigate to="/admin/questionnaires" />,
});

// Questionnaire routes — accessible to both admins and users
const questionnairesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/questionnaires",
  component: () => (
    <ProtectedRoute allowedRoles={["admin", "user"]}>
      <AdminLayout>
        <Suspense fallback={<PageLoader />}>
          <QuestionnairesPage />
        </Suspense>
      </AdminLayout>
    </ProtectedRoute>
  ),
});

const newQuestionnaireRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/questionnaires/new",
  component: () => (
    <ProtectedRoute allowedRoles={["admin", "user"]}>
      <AdminLayout>
        <Suspense fallback={<PageLoader />}>
          <NewQuestionnairePage />
        </Suspense>
      </AdminLayout>
    </ProtectedRoute>
  ),
});

const editQuestionnaireRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/questionnaires/$id/edit",
  validateSearch: (
    search: Record<string, unknown>,
  ): { viewOnly?: boolean } => ({
    viewOnly: search.viewOnly === true || search.viewOnly === "true",
  }),
  component: () => (
    <ProtectedRoute allowedRoles={["admin", "user"]}>
      <AdminLayout>
        <Suspense fallback={<PageLoader />}>
          <EditQuestionnairePage />
        </Suspense>
      </AdminLayout>
    </ProtectedRoute>
  ),
});

const sessionsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/sessions",
  component: SessionsPage,
});

const sessionDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/sessions/$id",
  component: SessionDetailPage,
});

const usersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/users",
  component: UsersPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/settings",
  component: SettingsPage,
});
const imagesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/images",
  component: ImagesPage,
});

const debugRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/debug",
  component: DebugPage,
});

// Player routes (public)
const playerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/play",
  component: () => (
    <PlayerLayout>
      {/* Silently redirect admins who land on /play back to /admin */}
      <AdminPostLoginRedirect />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </PlayerLayout>
  ),
});

const playerJoinRoute = createRoute({
  getParentRoute: () => playerRoute,
  path: "/",
  validateSearch: (
    search: Record<string, unknown>,
  ): { sessionId?: string } => ({
    sessionId:
      typeof search.sessionId === "string" ? search.sessionId : undefined,
  }),
  component: PlayerJoinPage,
});

const playerGameRoute = createRoute({
  getParentRoute: () => playerRoute,
  path: "/session/$id",
  component: PlayerGamePage,
});

const playerResultsRoute = createRoute({
  getParentRoute: () => playerRoute,
  path: "/results",
  component: MyResultsPage,
});

// Router
const routeTree = rootRoute.addChildren([
  indexRoute,
  // Questionnaire routes lifted to root so they accept users as well as admins
  questionnairesRoute,
  newQuestionnaireRoute,
  editQuestionnaireRoute,
  adminRoute.addChildren([
    adminIndexRoute,
    sessionsRoute,
    sessionDetailRoute,
    usersRoute,
    settingsRoute,
    imagesRoute,
    debugRoute,
  ]),
  playerRoute.addChildren([
    playerJoinRoute,
    playerGameRoute,
    playerResultsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-center" />
    </>
  );
}
