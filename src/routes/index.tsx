import RouterRoot from "./RouterRoot";
import ProtectedRoute from "./ProtectedRoute";
import RootRedirect from "./RootRedirect";

// Layouts
import AuthLayout from "../layouts/AuthLayout";
import LoginLayout from "../layouts/LoginLayout";
import MainLayout from "../layouts/MainLayout";

// Pages
import LoginPage from "../pages/auth/LoginPage";
import SignUpPage from "../pages/auth/SignUpPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import TeacherPage from "../pages/teacher/TeacherPage";
import StudentPage from "../pages/student/StudentPage";
import CoursePage from "../pages/course/CoursePage";
import ClassPage from "../pages/class/ClassPage";
import ClassDetailPage from "../pages/class/ClassDetailPage";
import RoomPage from "../pages/room/RoomPage";
import SchedulePage from "../pages/schedule/SchedulePage";
import EnrollmentPage from "../pages/enrollment/EnrollmentPage";
import ProfilePage from "../pages/profile/ProfilePage";
import NotFoundPage from "../pages/error/NotFoundPage";
import AccessDeniedPage from "../pages/error/AccessDeniedPage";

export const routes = [
  {
    path: "/login",
    element: <RouterRoot layout={LoginLayout} element={LoginPage} />,
  },
  {
    path: "/signup",
    element: <RouterRoot layout={AuthLayout} element={SignUpPage} />,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["superadmin", "admin", "staff"]}>
        <RouterRoot layout={MainLayout} element={DashboardPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/teachers",
    element: (
      <ProtectedRoute allowedRoles={["admin", "superadmin", "staff"]}>
        <RouterRoot layout={MainLayout} element={TeacherPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/students",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "teacher", "staff"]}
      >
        <RouterRoot layout={MainLayout} element={StudentPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/courses",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "teacher", "student", "staff"]}
      >
        <RouterRoot layout={MainLayout} element={CoursePage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/classes",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "staff", "student", "teacher"]}
      >
        <RouterRoot layout={MainLayout} element={ClassPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/classes/:classId",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "staff", "teacher"]}
      >
        <RouterRoot layout={MainLayout} element={ClassDetailPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/rooms",
    element: (
      <ProtectedRoute allowedRoles={["admin", "superadmin", "staff"]}>
        <RouterRoot layout={MainLayout} element={RoomPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/schedules",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "staff", "teacher", "student"]}
      >
        <RouterRoot layout={MainLayout} element={SchedulePage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/enrollments",
    element: (
      <ProtectedRoute
        allowedRoles={["admin", "superadmin", "staff", "student"]}
      >
        <RouterRoot layout={MainLayout} element={EnrollmentPage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <RouterRoot layout={MainLayout} element={ProfilePage} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/403",
    element: <AccessDeniedPage />,
  },
  {
    path: "/404",
    element: <NotFoundPage />,
  },
  {
    path: "/",
    element: <RootRedirect />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
];

export default routes;
