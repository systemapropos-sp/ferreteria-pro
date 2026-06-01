import { Routes, Route } from "react-router";
import { LanguageProvider } from "@/providers/LanguageProvider";
import { Suspense, lazy } from "react";
import { Spinner } from "@/components/ui/spinner";

// Landing Page
import LandingPage from "./pages/LandingPage";

// Auth
import Login from "./pages/Login";

// Lazy load dashboard pages
const DashboardLayout = lazy(() => import("./components/layout/DashboardLayout"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const POSPage = lazy(() => import("./pages/dashboard/POSPage"));
const ProductsPage = lazy(() => import("./pages/dashboard/ProductsPage"));
const CustomersPage = lazy(() => import("./pages/dashboard/CustomersPage"));
const EmployeesPage = lazy(() => import("./pages/dashboard/EmployeesPage"));
const SuppliersPage = lazy(() => import("./pages/dashboard/SuppliersPage"));
const PurchasesPage = lazy(() => import("./pages/dashboard/PurchasesPage"));
const ExpensesPage = lazy(() => import("./pages/dashboard/ExpensesPage"));
const BranchesPage = lazy(() => import("./pages/dashboard/BranchesPage"));
const TransfersPage = lazy(() => import("./pages/dashboard/TransfersPage"));
const ReportsPage = lazy(() => import("./pages/dashboard/ReportsPage"));
const SettingsPage = lazy(() => import("./pages/dashboard/SettingsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

function DashboardRoutes() {
  return (
    <DashboardLayout>
      <Suspense fallback={<div className="flex items-center justify-center h-full"><Spinner className="w-8 h-8" /></div>}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pos" element={<POSPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/branches" element={<BranchesPage />} />
          <Route path="/transfers" element={<TransfersPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Suspense>
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Spinner className="w-8 h-8" /></div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard/*" element={<DashboardRoutes />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </LanguageProvider>
  );
}
