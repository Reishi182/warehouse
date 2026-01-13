import MainLayout from '@/components/layout/MainLayout';
import PageSkeleton from '@/components/common/PageSkeleton';
import {
  StatsGrid,
  StockDistributionChart,
  RequestStatusChart,
  LowStockAlert,
  DashboardActivityHub,
} from '@/components/dashboard';
import { useAuth, useRole } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';

export default function Dashboard() {
  const { profile } = useAuth();
  const role = useRole();
  const { products, requests, suratJalans, stockLogs, sales, cashTransfers, loading } = useData();

  // Low stock products
  const lowStockProducts = products.filter(p =>
    p.stock.gudang < 20 || p.stock.toko < 10
  );

  // Chart data
  const stockByLocationData = [
    { name: 'Gudang', value: products.reduce((acc, p) => acc + p.stock.gudang, 0) },
    { name: 'Toko', value: products.reduce((acc, p) => acc + p.stock.toko, 0) },
    { name: 'Lainnya', value: products.reduce((acc, p) => acc + p.stock.lainnya, 0) },
  ];

  const requestStatusData = [
    { name: 'Pending', count: requests.filter(r => r.status === 'pending').length },
    { name: 'Disetujui', count: requests.filter(r => r.status === 'approved').length },
    { name: 'Selesai', count: requests.filter(r => r.status === 'completed').length },
    { name: 'Ditolak', count: requests.filter(r => r.status === 'rejected').length },
  ];

  if (loading) {
    return (
      <MainLayout
        title={`Selamat Datang, ${profile?.name || 'User'}`}
        subtitle="Ringkasan inventaris dan aktivitas terbaru"
      >
        <PageSkeleton variant="dashboard" />
      </MainLayout>
    );
  }

  return (
    <MainLayout
      title={`Selamat Datang, ${profile?.name || 'User'}`}
      subtitle="Ringkasan inventaris dan aktivitas terbaru"
    >
      {/* Role-Specific Stats Grid */}
      <StatsGrid
        role={role}
        products={products}
        sales={sales}
        cashTransfers={cashTransfers}
        suratJalans={suratJalans}
        requests={requests}
      />

      {/* Charts - show for roles that need inventory overview */}
      {(role === 'warehouse' || role === 'admin' || role === 'main_office') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <StockDistributionChart data={stockByLocationData} />
          <RequestStatusChart data={requestStatusData} />
        </div>
      )}

      {/* Low Stock Alert - for warehouse and admin */}
      {(role === 'warehouse' || role === 'admin') && lowStockProducts.length > 0 && (
        <LowStockAlert products={lowStockProducts} />
      )}

      {/* Unified Activity Hub with Tabs */}
      <DashboardActivityHub
        role={role}
        requests={requests}
        stockLogs={stockLogs}
        sales={sales}
        suratJalans={suratJalans}
      />
    </MainLayout>
  );
}
