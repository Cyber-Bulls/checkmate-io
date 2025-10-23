import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import MonitorList from "./pages/MonitorList";
import CreateMonitor from "./pages/CreateMonitor";
import MonitorDetail from "./pages/MonitorDetail";
import AlertChannels from "./pages/AlertChannels";
import StatusPages from "./pages/StatusPages";
import PublicStatus from "./pages/PublicStatus";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/monitors" element={<MonitorList />} />
          <Route path="/dashboard/monitors/new" element={<CreateMonitor />} />
          <Route path="/dashboard/monitors/:id" element={<MonitorDetail />} />
          <Route path="/dashboard/monitors/:id/edit" element={<CreateMonitor />} />
          <Route path="/dashboard/alerts" element={<AlertChannels />} />
          <Route path="/dashboard/status-pages" element={<StatusPages />} />
          <Route path="/dashboard/settings" element={<Settings />} />
          <Route path="/status/:slug" element={<PublicStatus />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
