import { Routes, Route } from "react-router";
import { LanguageProvider } from "@/providers/LanguageProvider";

// Pages - direct imports (no lazy loading for portal preview compatibility)
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import DashboardLayout from "./components/layout/DashboardLayout";
import DashboardPage from "./pages/dashboard/DashboardPage";
import POSPage from "./pages/dashboard/POSPage";
import ProductsPage from "./pages/dashboard/ProductsPage";
import CustomersPage from "./pages/dashboard/CustomersPage";
import EmployeesPage from "./pages/dashboard/EmployeesPage";
import SuppliersPage from "./pages/dashboard/SuppliersPage";
import PurchasesPage from "./pages/dashboard/PurchasesPage";
import ExpensesPage from "./pages/dashboard/ExpensesPage";
import BranchesPage from "./pages/dashboard/BranchesPage";
import TransfersPage from "./pages/dashboard/TransfersPage";
import ReportsPage from "./pages/dashboard/ReportsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import NotFound from "./pages/NotFound";

function DashboardRoutes() {
  return (
    <DashboardLayout>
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
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard/*" element={<DashboardRoutes />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </LanguageProvider>
  );
}
