import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import MonitorList from "./pages/MonitorList";
import CreateMonitor from "./pages/CreateMonitor";
import EditMonitor from "./pages/EditMonitor";
import MonitorDetail from "./pages/MonitorDetail";
import AlertChannels from "./pages/AlertChannels";
import StatusPages from "./pages/StatusPages";
import PublicStatus from "./pages/PublicStatus";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

// Create QueryClient outside component to prevent recreation on every render
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/status/:slug" element={<PublicStatus />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/monitors"
                element={
                  <ProtectedRoute>
                    <MonitorList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/monitors/new"
                element={
                  <ProtectedRoute>
                    <CreateMonitor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/monitors/:id"
                element={
                  <ProtectedRoute>
                    <MonitorDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/monitors/:id/edit"
                element={
                  <ProtectedRoute>
                    <EditMonitor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/alerts"
                element={
                  <ProtectedRoute>
                    <AlertChannels />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/status-pages"
                element={
                  <ProtectedRoute>
                    <StatusPages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
