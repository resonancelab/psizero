import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { OrganizationProvider } from "@/contexts/OrganizationContext";
import { ChatButton } from "@/components/ChatButton";
import HowItWorks from './pages/HowItWorks';
import { AdminLayout } from "@/components/admin/AdminLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { featureFlags } from "@/config/features";
import Home from "./pages/Home";
import Docs from "./pages/Docs";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Onboarding from "./pages/Onboarding";
import Account from "./pages/Account";
import Security from "./pages/Security";
import NotFound from "./pages/NotFound";
import Billing from "./pages/Billing";
import Plans from "./pages/Plans";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import InvoiceDetails from "./pages/InvoiceDetails";
import GettingStarted from "./pages/GettingStarted";
import Help from "./pages/Help";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Cookies from "./pages/Cookies";
import Playground from "./pages/Playground";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import Organizations from "./pages/Organizations";
import UserSettings from "./pages/UserSettings";
import HomeDashboard from "./pages/HomeDashboard";
import ViewAllActivity from "./pages/ViewAllActivity";
import SRSManagement from "./pages/manage/SRSManagement";
import SysadminSetup from "./components/SysadminSetup";

const queryClient = new QueryClient();

const App = () => {
  const SetupRedirect = () => {
    const navigate = useNavigate();
    return <SysadminSetup onSetupComplete={() => navigate('/')} />;
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <OrganizationProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/setup" element={<SetupRedirect />} />
                  <Route path="/" element={<Home />} />
                  <Route path="/docs" element={<Docs />} />
                  <Route path="/playground" element={<Playground />} />
                  
                  {/* Auth Routes */}
                  <Route path="/signin" element={<SignIn />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/verify-email" element={<VerifyEmail />} />
                  <Route path="/onboarding" element={<Onboarding />} />
                  
                  {/* User Dashboard & Settings */}
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <HomeDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/user-settings" element={
                    <ProtectedRoute>
                      <UserSettings />
                    </ProtectedRoute>
                  } />
                  <Route path="/activity" element={
                    <ProtectedRoute>
                      <ViewAllActivity />
                    </ProtectedRoute>
                  } />
                  <Route path="/account" element={<Account />} />
                  <Route path="/security" element={<Security />} />
                  
                  {/* Organization & Billing */}
                  <Route path="/organizations" element={
                    <ProtectedRoute>
                      <Organizations />
                    </ProtectedRoute>
                  } />
                  
                  {/* Billing routes - hidden during free trial */}
                  {featureFlags.showBilling && (
                    <>
                      <Route path="/billing" element={<Billing />} />
                      <Route path="/payment/success" element={<PaymentSuccess />} />
                      <Route path="/payment/failed" element={<PaymentFailed />} />
                      <Route path="/invoices/:id" element={<InvoiceDetails />} />
                    </>
                  )}
                  
                  {/* Pricing routes - hidden during free trial */}
                  {featureFlags.showPricing && (
                    <Route path="/plans" element={<Plans />} />
                  )}
                  
                  {/* SRS Management */}
                  <Route path="/manage/srs" element={
                    <ProtectedRoute>
                      <SRSManagement />
                    </ProtectedRoute>
                  } />
                  
                  {/* Admin Routes */}
                  <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                  <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                  
                  {/* Support & Legal */}
                  <Route path="/getting-started" element={<GettingStarted />} />
                  <Route path="/help" element={<Help />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/cookies" element={<Cookies />} />
                  
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
              <ChatButton />
            </TooltipProvider>
          </OrganizationProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
