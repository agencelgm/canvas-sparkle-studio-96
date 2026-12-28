import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "./contexts/AuthContext";
import { DiagnosticProvider } from "./components/diagnostic/DiagnosticContext";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import Index from "./pages/Index";
import AboutPage from "./pages/AboutPage";
import SystemeAcquisitionPage from "./pages/SystemeAcquisitionPage";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import ServiceAreaPage from "./pages/ServiceAreaPage";
import ContactPage from "./pages/ContactPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminSignup from "./pages/admin/AdminSignup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBlogPosts from "./pages/admin/AdminBlogPosts";
import AdminBlogPostForm from "./pages/admin/AdminBlogPostForm";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminQualifications from "./pages/admin/AdminQualifications";
import AdminAbTest from "./pages/admin/AdminAbTest";
import NotFound from "./pages/NotFound";
import ServicesLogoPage from "./pages/ServicesLogoPage";
import ServicesSiteInternetPage from "./pages/ServicesSiteInternetPage";
import CabinetsComptablesPage from "./pages/CabinetsComptablesPage";
import CabinetsMerciPage from "./pages/CabinetsMerciPage";
import LeadAgencePage from "./pages/LeadAgencePage";
import LeadCabinetsComptablesPage from "./pages/LeadCabinetsComptablesPage";
import LeadSystemePage from "./pages/LeadSystemePage";
import LeadSystemeMerciPage from "./pages/LeadSystemeMerciPage";
import PromoSitePage from "./pages/PromoSitePage";
import PromoSiteMerciPage from "./pages/PromoSiteMerciPage";
import PromoSiteInfosPage from "./pages/PromoSiteInfosPage";
import LeadCabinetsFormationPage from "./pages/LeadCabinetsFormationPage";
import LeadAgenceRendezVousPage from "./pages/LeadAgenceRendezVousPage";
import LeadAgenceRendezVousConfirmePage from "./pages/LeadAgenceRendezVousConfirmePage";
import LeadAgencePilotePage from "./pages/LeadAgencePilotePage";
import LeadAgenceFormationFacebookPage from "./pages/LeadAgenceFormationFacebookPage";
import LeadAgenceGroupeWhatsappPage from "./pages/LeadAgenceGroupeWhatsappPage";
import AdminLeadsAgence from "./pages/admin/AdminLeadsAgence";
import AdminSystemeTest from "./pages/admin/AdminSystemeTest";

// Charge a la demande : la page embarque le calcul et la validation du formulaire.
const BudgetCalculatorPage = lazy(() => import("./pages/BudgetCalculatorPage"));

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
          <DiagnosticProvider>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/systeme-acquisition" element={<SystemeAcquisitionPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/logo" element={<ServicesLogoPage />} />
              <Route path="/services/site-internet" element={<ServicesSiteInternetPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/zones/:slug" element={<ServiceAreaPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/cabinets-comptables" element={<CabinetsComptablesPage />} />
              <Route path="/cabinets-comptables/merci" element={<CabinetsMerciPage />} />
              <Route path="/calculateur-budget-publicitaire" element={<Suspense fallback={null}><BudgetCalculatorPage /></Suspense>} />
              <Route path="/lead-agence-marketing" element={<LeadAgencePage />} />
              <Route path="/testez-le-systeme" element={<LeadSystemePage />} />
              <Route path="/testez-le-systeme/merci" element={<LeadSystemeMerciPage />} />
              <Route path="/offre-site-internet" element={<PromoSitePage />} />
              <Route path="/offre-site-internet/merci" element={<PromoSiteMerciPage />} />
              <Route path="/offre-site-internet/infos" element={<PromoSiteInfosPage />} />
              <Route path="/lead-cabinets-comptables" element={<LeadCabinetsComptablesPage />} />
              <Route path="/lead-cabinets-comptables/formation" element={<LeadCabinetsFormationPage />} />
              <Route path="/lead-agence-marketing/rendez-vous" element={<LeadAgenceRendezVousPage />} />
              <Route
                path="/lead-agence-marketing/rendez-vous-confirme"
                element={<LeadAgenceRendezVousConfirmePage />}
              />
              <Route path="/lead-agence-marketing/formation" element={<Navigate to="/lead-agence-marketing/programme-pilote" replace />} />
              <Route path="/lead-agence-marketing/programme-pilote" element={<LeadAgencePilotePage />} />
              <Route path="/lead-agence-marketing/formation-facebook" element={<LeadAgenceFormationFacebookPage />} />
              <Route path="/lead-agence-marketing/groupe-whatsapp" element={<LeadAgenceGroupeWhatsappPage />} />
              
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/signup" element={<AdminSignup />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/posts"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminBlogPosts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/posts/new"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminBlogPostForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/posts/:id"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminBlogPostForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminCategories />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/contacts"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminContacts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/leads-agence"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminLeadsAgence />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/qualifications"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminQualifications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/test-systeme"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminSystemeTest />
                  </ProtectedRoute>
                }
              />
              <Route path="/admin/test-ab" element={<ProtectedRoute requireAdmin><AdminAbTest /></ProtectedRoute>} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </DiagnosticProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
