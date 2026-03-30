import { createRouter, createRoute, createRootRoute, redirect } from "@tanstack/react-router";
import AppLayout from "@/components/layout/AppLayout";
import Login from "@/pages/Login";
import OTP from "@/pages/OTP";
import Signup from "@/pages/Signup";
import Dashboard from "@/pages/Dashboard";
import CostSummary from "@/pages/CostSummary";
import Performance from "@/pages/Performance";
import Advisory from "@/pages/Advisory";
import Kubernetes from "@/pages/Kubernetes";
import Databricks from "@/pages/Databricks";
import Fabric from "@/pages/Fabric";
import SettingsPage from "@/pages/Settings";
import Notifications from "@/pages/Notifications";
import AdminDashboard from "@/pages/AdminDashboard";
import Onboarding from "@/pages/Onboarding";
import Profile from "@/pages/Profile";
import Automation from "@/pages/Automation";
import OnPremise from "@/pages/OnPremise";
import AmBluePage from "@/pages/AmBluePage";
import NotFound from "@/pages/NotFound";

const rootRoute = createRootRoute({
  notFoundComponent: NotFound,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: Login,
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signup",
  component: Signup,
});

const otpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/otp",
  component: OTP,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: AppLayout,
});

const adminRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/admin",
  component: AdminDashboard,
});

const adminOnboardingRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/admin/onboarding",
  component: Onboarding,
});

const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/dashboard",
  component: Dashboard,
});

const costSummaryRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/cost-summary",
  component: CostSummary,
});

const performanceRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/performance",
  component: Performance,
});

const advisoryRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/advisory",
  component: Advisory,
});

const automationRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/automation",
  component: Automation,
});

const kubernetesRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/kubernetes",
  component: Kubernetes,
});

const databricksRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/databricks",
  component: Databricks,
});

const fabricRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/fabric",
  component: Fabric,
});

const settingsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/settings",
  component: SettingsPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/notifications",
  component: Notifications,
});

const profileRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/profile",
  component: Profile,
});

const onPremiseRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/on-premise",
  component: OnPremise,
});

const amBlueRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/amblue",
  component: AmBluePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  signupRoute,
  otpRoute,
  layoutRoute.addChildren([
    adminRoute,
    adminOnboardingRoute,
    dashboardRoute,
    costSummaryRoute,
    performanceRoute,
    advisoryRoute,
    automationRoute,
    kubernetesRoute,
    databricksRoute,
    fabricRoute,
    settingsRoute,
    notificationsRoute,
    profileRoute,
    onPremiseRoute,
    amBlueRoute,
  ]),
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
