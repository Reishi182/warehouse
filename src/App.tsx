import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import ErrorBoundary from "@/components/common/ErrorBoundary";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import StockIn from "./pages/StockIn";
import StockRequests from "./pages/StockRequests";

import Approval from "./pages/Approval";
import Reports from "./pages/Reports";
import Sales from "./pages/Sales";
import CashTransfer from "./pages/CashTransfer";
import CashHistory from "./pages/CashHistory";
import StockOpname from "./pages/StockOpname";
import Users from "./pages/Users";
import Customers from "./pages/customers/Customers";
import Settings from "./pages/Settings";
import StockRequestsNew from "@/pages/stock-request/StockRequestsNew";
import StockShipments from '@/pages/stock-request/StockShipments';
import StockApprovals from '@/pages/stock-request/StockApprovals';
import GoodsReceipt from '@/pages/stock-request/GoodsReceipt';
import SuratJalanMainOffice from '@/pages/surat-jalan/SuratJalanMainOffice';
import SuratJalanWarehouse from '@/pages/surat-jalan/SuratJalanWarehouse';
import SuratJalanAuditor from '@/pages/surat-jalan/SuratJalanAuditor';
import InvoiceMainOffice from '@/pages/invoices/InvoiceMainOffice';
import Suppliers from '@/pages/suppliers/Suppliers';
import PurchaseOrderMainOffice from '@/pages/purchase-orders/PurchaseOrderMainOffice';
import PurchaseOrderAuditor from '@/pages/purchase-orders/PurchaseOrderAuditor';
import PurchaseOrderReceipt from '@/pages/purchase-orders/PurchaseOrderReceipt';
import GeneralTransactions from '@/pages/finance/GeneralTransactions';
import POS from './pages/POS';
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />

      <Route path="/products" element={
        <ProtectedRoute>
          <Products />
        </ProtectedRoute>
      } />

      <Route path="/surat-jalan" element={<ProtectedRoute><SuratJalanMainOffice /></ProtectedRoute>} />
      <Route path="/invoices" element={<ProtectedRoute><InvoiceMainOffice /></ProtectedRoute>} />
      <Route path="/surat-jalan/warehouse" element={<ProtectedRoute><SuratJalanWarehouse /></ProtectedRoute>} />
      <Route path="/surat-jalan/auditor" element={<ProtectedRoute><SuratJalanAuditor /></ProtectedRoute>} />
      <Route path="/stock-in" element={
        <ProtectedRoute>
          <StockIn />
        </ProtectedRoute>
      } />

      <Route path="/requests" element={
        <ProtectedRoute>
          <StockRequestsNew />
        </ProtectedRoute>
      } />

      <Route path="/requests/approval" element={
        <ProtectedRoute>
          <StockApprovals />
        </ProtectedRoute>
      } />

      <Route path="/requests/shipments" element={
        <ProtectedRoute>
          <StockShipments />
        </ProtectedRoute>
      } />

      <Route path="/requests/receipt" element={
        <ProtectedRoute>
          <GoodsReceipt />
        </ProtectedRoute>
      } />

      <Route path="/approval" element={
        <ProtectedRoute>
          <Approval />
        </ProtectedRoute>
      } />

      <Route path="/reports" element={
        <ProtectedRoute>
          <Reports />
        </ProtectedRoute>
      } />

      <Route path="/pos" element={
        <ProtectedRoute>
          <POS />
        </ProtectedRoute>
      } />

      <Route path="/sales" element={
        <ProtectedRoute>
          <Sales />
        </ProtectedRoute>
      } />

      <Route path="/cash-transfer" element={
        <ProtectedRoute>
          <CashTransfer />
        </ProtectedRoute>
      } />

      <Route path="/cash-history" element={
        <ProtectedRoute>
          <CashHistory />
        </ProtectedRoute>
      } />

      <Route path="/stock-opname" element={
        <ProtectedRoute>
          <StockOpname />
        </ProtectedRoute>
      } />

      <Route path="/users" element={
        <ProtectedRoute>
          <Users />
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      } />

      <Route path="/customers" element={
        <ProtectedRoute>
          <Customers />
        </ProtectedRoute>
      } />

      {/* Supplier & Purchase Order Routes */}
      <Route path="/suppliers" element={<ProtectedRoute><Suppliers /></ProtectedRoute>} />
      <Route path="/purchase-orders" element={<ProtectedRoute><PurchaseOrderMainOffice /></ProtectedRoute>} />
      <Route path="/purchase-orders/approval" element={<ProtectedRoute><PurchaseOrderAuditor /></ProtectedRoute>} />
      <Route path="/purchase-orders/receipt" element={<ProtectedRoute><PurchaseOrderReceipt /></ProtectedRoute>} />

      <Route path="/finance/transactions" element={
        <ProtectedRoute>
          <GeneralTransactions />
        </ProtectedRoute>
      } />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <ErrorBoundary>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <DataProvider>
            <SidebarProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <HashRouter>
                  <AppRoutes />
                </HashRouter>
              </TooltipProvider>
            </SidebarProvider>
          </DataProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;

