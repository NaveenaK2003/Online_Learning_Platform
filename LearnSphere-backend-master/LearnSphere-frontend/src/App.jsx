import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./ScrollToTop";

import Hero from "./landing/Hero";
import Features from "./landing/Features";
import Courses from "./landing/Courses";
import About from "./landing/About";
import Contact from "./landing/Contact";

import LoginPage from "./pages/LoginPage";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

import { CourseCatalog } from "./catalog/CourseCatalog";
import InstructorRouteWrapper from "./catalog/InstructorRouteWrapper";
import CoursePageWrapper from "./catalog/CoursePageWrapper";
import CoursePaymentWrapper from "./catalog/CoursePaymentWrapper";

import DashBoard from "./dashboard/DashBoard";
import InstructorDashboard from "./dashboard/InstructorDashboard";
import QuizPage from "./pages/QuizPage";
import AssignmentPage from "./pages/AssignmentPage";
import CodingExercisePage from "./pages/CodingExercisePage";

import CourseAddingForm from "./instructor/CourseAddingForm";
import InstructorAnnouncementForm from "./instructor/InstructorAnnouncementForm";
import CourseView from "./instructor/CourseView";

import CoursePaymentHistory from "./pages/CoursePaymentHistory";
import MyLearningPage from "./pages/MyLearningPage";
import Profile from "./pages/Profile";
import InstructorDetails from "./pages/InstructorDetails";

import RoleRoute from "./RoleRoute";
import NotAuthorized from "./pages/NotAuthorized";
import NotFound from "./pages/NotFound";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "./admin/components/ui/tooltip";
import { SidebarProvider } from "./admin/components/ui/sidebar";
import { CourseProvider } from "./admin/components/context/CourseContext";
import { Toaster as Sonner } from "./admin/components/ui/sonner";
import { Toaster } from "./admin/components/ui/toaster";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AdminIndex from "./admin/pages/Index";
import AdminNotFound from "./admin/pages/NotFound";
import AdminNotifications from "./admin/pages/Notifications";
import AdminStudents from "./admin/pages/Students";
import AdminCourses from "./admin/pages/Courses";
import AdminCourseDashboard from "./admin/pages/CourseDashboard";
import AdminInstructors from "./admin/pages/Instructors";
import AdminAnalytics from "./admin/pages/Analytics";
import AdminReports from "./admin/pages/Reports";
import AdminPayments from "./admin/pages/Payments";
import AdminFlagged from "./admin/pages/Flagged";
import ResetPassword from "./pages/ResetPassword ";
import ApiTest from "./components/ApiTest";
import AnnouncementTest from "./pages/AnnouncementTest";

import Forum from "./forum/Forum";
import { ForumProvider } from "./forum/context/ForumContext";

const queryClient = new QueryClient();

function AppContent() {
  const location = useLocation();

  // Check if current path matches any defined routes
  const isDefinedRoute =
    [
      "/",
      "/login",
      "/signup",
      "/forgot-password",
      "/catalog",
      "/instructor-details",
      "/not-authorized",
    ].some((route) => location.pathname === route) ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/user/") ||
    location.pathname.startsWith("/instructor/") ||
    location.pathname.startsWith("/course/") ||
    location.pathname.includes("/quiz/") ||
    location.pathname.includes("/assignment/") ||
    location.pathname.includes("/coding/") ||
    location.pathname.includes("/forum/");

  const hideFooter =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/instructor-details" ||
    location.pathname.startsWith("/admin") ||
    location.pathname.includes("/quiz/") ||
    location.pathname.includes("/assignment/") ||
    location.pathname.includes("/coding/") ||
    location.pathname.includes("/forum/") ||
    !isDefinedRoute;
  const hideHeader =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/instructor-details" ||
    location.pathname.startsWith("/admin") ||
    location.pathname.includes("/quiz/") ||
    location.pathname.includes("/assignment/") ||
    location.pathname.includes("/coding/") ||
    location.pathname.includes("/forum/") ||
    !isDefinedRoute;

  return (
    <div className="min-h-screen bg-white">
      {!hideHeader && <Header />}
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <>
              <Hero />
              <Features />
              <Courses />
              <About />
              <Contact />
            </>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/catalog" element={<CourseCatalog />} />
        <Route path="/course/:id" element={<CoursePageWrapper />} />
        <Route
          path="/user/course/:id/payment"
          element={<CoursePaymentWrapper />}
        />
        <Route path="/instructor/:id" element={<InstructorRouteWrapper />} />
        <Route path="/instructor-details" element={<InstructorDetails />} />
        <Route path="/not-authorized" element={<NotAuthorized />} />
        <Route path="/api-test" element={<ApiTest />} />
        <Route path="/announcement-test" element={<AnnouncementTest />} />
        {/* User (student and instructor) learning routes */}
        <Route element={<RoleRoute allowedRoles={["student", "instructor"]} />}>
          <Route path="/user/dashboard" element={<DashBoard />} />
          <Route path="/user/my-learning" element={<MyLearningPage />} />
          <Route path="/user/profile" element={<Profile />} />
          <Route
            path="/user/payment-history"
            element={<CoursePaymentHistory />}
          />
          <Route path="/user/course/:id/dashboard" element={<DashBoard />} />
          <Route path="/user/course/:id" element={<CoursePageWrapper />} />
          <Route
            path="/user/course/:courseId/quiz/:lessonId"
            element={<QuizPage />}
          />
          <Route
            path="/user/course/:courseId/assignment/:lessonId"
            element={<AssignmentPage />}
          />
          <Route
            path="/user/course/:courseId/coding/:lessonId"
            element={<CodingExercisePage />}
          />
           {/* Forum routes */}
          <Route path="/user/course/:courseId/forum" element={<Forum />} />
          <Route path="/forum/:courseId" element={<Forum />} />
        </Route>
        {/* Instructor routes (instructor and admin) */}
        <Route element={<RoleRoute allowedRoles={["instructor", "admin"]} />}>
          <Route
            path="/instructor/dashboard"
            element={<InstructorDashboard />}
          />
          <Route
            path="/instructor/course-adding"
            element={<CourseAddingForm />}
          />
          <Route
            path="/instructor/course-adding/:courseId"
            element={<CourseAddingForm />}
          />
          <Route
            path="/instructor/announcement"
            element={<InstructorAnnouncementForm />}
          />
          <Route path="/instructor/course/:id" element={<CourseView />} />
          <Route
            path="/instructor/profile"
            element={<Profile />}
          />
        </Route>
        {/* Admin routes */}
        <Route element={<RoleRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin/*"
            element={
              <TooltipProvider>
                <SidebarProvider>
                  <CourseProvider>
                    <Routes>
                      <Route
                        path=""
                        element={<Navigate to="dashboard" replace />}
                      />
                      <Route path="dashboard" element={<AdminIndex />} />
                      <Route
                        path="notifications"
                        element={<AdminNotifications />}
                      />
                      <Route path="students" element={<AdminStudents />} />
                      <Route path="courses" element={<AdminCourses />} />
                      <Route
                        path="course/:id"
                        element={<AdminCourseDashboard />}
                      />
                      <Route
                        path="instructors"
                        element={<AdminInstructors />}
                      />
                      <Route path="analytics" element={<AdminAnalytics />} />
                      <Route path="reports" element={<AdminReports />} />
                      <Route path="payments" element={<AdminPayments />} />
                      <Route path="flagged" element={<AdminFlagged />} />
                      <Route path="*" element={<AdminNotFound />} />
                    </Routes>
                    <Toaster />
                    <Sonner />
                    <ToastContainer position="top-right" autoClose={3000} />
                  </CourseProvider>
                </SidebarProvider>
              </TooltipProvider>
            }
          />
        </Route>

        {/* 404 - Catch all unmatched routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {/* Global toast container for non-admin pages */}
      {!location.pathname.startsWith('/admin') && (
        <ToastContainer position="top-right" autoClose={3000} />
      )}
      {!hideFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}



export default App;
