import { useState } from 'react';
import { Package, MoreHorizontal, Pencil, Trash2, Plus, Minus } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import BarcodeScanner from '@/components/common/BarcodeScanner';
import PageSkeleton from '@/components/common/PageSkeleton';
import { AddProductDialog, EditProductDialog } from '@/components/products';
import { useData } from '@/contexts/DataContext';
import { useRole } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Product } from '@/types';
import { BeautifulTable } from '@/components/common/BeautifulTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Products() {
  const { products, addProduct, updateProduct, deleteProduct, getProductByBarcode, loading } = useData();
  const role = useRole();
  const { toast } = useToast();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Quick stock adjustment state
  const [stockAdjustDialog, setStockAdjustDialog] = useState(false);
  const [stockAdjustProduct, setStockAdjustProduct] = useState<Product | null>(null);
  const [stockAdjustments, setStockAdjustments] = useState({ gudang: 0, toko: 0, lainnya: 0 });

  // Role permissions
  // Kasir & Gudang: can add product, edit name/barcode/photo only
  // Auditor: can adjust stock and delete
  // Admin: full access
  const canAddProduct = role === 'admin' || role === 'warehouse' || role === 'cashier';
  const canEditProduct = role === 'admin' || role === 'warehouse' || role === 'cashier' || role === 'auditor';
  const canDeleteProduct = role === 'admin' || role === 'auditor'; // Only auditor and admin can delete
  const canAdjustStock = role === 'admin' || role === 'auditor'; // Only auditor and admin can adjust stock
  const canEditStockInForm = role === 'admin' || role === 'auditor'; // Only auditor and admin can edit stock in form

  if (loading) {
    return (
      <MainLayout title="Produk" subtitle="Kelola daftar produk dan stok">
        <PageSkeleton variant="table" />
      </MainLayout>
    );
  }

  const handleBarcodeScanned = (barcode: string) => {
    const product = getProductByBarcode(barcode);
    if (product) {
      toast({
        title: 'Produk ditemukan',
        description: product.name,
      });
    } else {
      toast({
        title: 'Produk tidak ditemukan',
        description: 'Barcode: ' + barcode,
        variant: 'destructive',
      });
    }
  };

  const handleAddProduct = async (product: {
    name: string;
    barcode: string;
    price: number;
    stock: { gudang: number; toko: number; lainnya: number };
    image_url?: string;
  }): Promise<boolean> => {
    const success = await addProduct(product);
    if (success) {
      setAddDialogOpen(false);
    }
    return success;
  };

  const handleDeleteProduct = async (id: string) => {
    const product = products.find(p => p.id === id);
    const ok = await deleteProduct(id);
    if (ok) {
      toast({
        title: 'Produk dihapus',
        description: `${product?.name} berhasil dihapus`,
      });
    }
  };

  const handleEditProduct = (id: string) => {
    setEditProductId(id);
    setEditDialogOpen(true);
  };

  const handleUpdateProduct = async (id: string, updates: Partial<Product>) => {
    await updateProduct(id, updates);
  };

  // Quick stock adjustment functions
  const openStockAdjustDialog = (product: Product) => {
    setStockAdjustProduct(product);
    setStockAdjustments({ gudang: 0, toko: 0, lainnya: 0 });
    setStockAdjustDialog(true);
  };

  const handleQuickStockAdjust = async () => {
    if (!stockAdjustProduct) return;

    const newStock = {
      gudang: Math.max(0, stockAdjustProduct.stock.gudang + stockAdjustments.gudang),
      toko: Math.max(0, stockAdjustProduct.stock.toko + stockAdjustments.toko),
      lainnya: Math.max(0, stockAdjustProduct.stock.lainnya + stockAdjustments.lainnya),
    };

    await updateProduct(stockAdjustProduct.id, { stock: newStock });
    toast({
      title: 'Stok diperbarui',
      description: `Stok ${stockAdjustProduct.name} berhasil diperbarui`,
    });
    setStockAdjustDialog(false);
  };

  const editProduct = editProductId ? products.find(p => p.id === editProductId) || null : null;

  const columns = [
    {
      header: 'Produk',
      accessorKey: 'name' as keyof Product,
      className: 'min-w-[200px]',
      cell: (item: Product) => (
        <div className="flex items-center gap-3">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name}
              className="w-10 h-10 rounded-lg object-cover bg-muted border border-border"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
              <Package className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="font-semibold text-foreground">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.barcode}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Harga',
      accessorKey: 'price' as keyof Product,
      cell: (item: Product) => (
        <span className="font-medium text-foreground">Rp {item.price?.toLocaleString('id-ID')}</span>
      )
    },
    {
      header: 'Gudang',
      accessorKey: 'stock' as keyof Product,
      sortKey: 'stock.gudang',
      className: 'text-center',
      cell: (item: Product) => (
        <div className="text-center">
          <Badge variant={item.stock.gudang < 10 ? 'destructive' : 'secondary'} className="rounded-full">
            {item.stock.gudang}
          </Badge>
        </div>
      )
    },
    {
      header: 'Toko',
      accessorKey: 'stock' as keyof Product,
      sortKey: 'stock.toko',
      className: 'text-center',
      cell: (item: Product) => (
        <div className="text-center">
          <Badge variant={item.stock.toko < 5 ? 'destructive' : 'secondary'} className="rounded-full">
            {item.stock.toko}
          </Badge>
        </div>
      )
    },
    {
      header: 'Total Stok',
      sortable: false,
      cell: (item: Product) => {
        const total = item.stock.gudang + item.stock.toko + item.stock.lainnya;
        return (
          <span className={`font-bold ${total < 5 ? 'text-destructive' : 'text-green-600'}`}>
            {total} Unit
          </span>
        )
      }
    },
    {
      header: '',
      sortable: false,
      cell: (item: Product) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl border-border shadow-lg w-48">
            {canAdjustStock && (
              <>
                <DropdownMenuItem
                  onClick={() => openStockAdjustDialog(item)}
                  className="gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Sesuaikan Stok
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            {canEditProduct && (
              <DropdownMenuItem
                onClick={() => handleEditProduct(item.id)}
                className="gap-2 cursor-pointer"
              >
                <Pencil className="w-4 h-4" /> Edit Produk
              </DropdownMenuItem>
            )}
            {canDeleteProduct && (
              <DropdownMenuItem
                onClick={() => handleDeleteProduct(item.id)}
                className="gap-2 cursor-pointer text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4" /> Hapus
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <MainLayout title="Produk" subtitle="Kelola daftar produk dan stok">
      <div className="space-y-6">
        {/* Header with Scanner and Add Button */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md w-full">
            <BarcodeScanner onScan={handleBarcodeScanned} placeholder="Scan barcode..." />
          </div>
          {canAddProduct && (
            <AddProductDialog
              onAdd={handleAddProduct}
              getProductByBarcode={getProductByBarcode}
              userRole={role}
            />
          )}
        </div>

        {/* Products Table */}
        <BeautifulTable
          data={products}
          columns={columns}
          title="Daftar Produk"
          subtitle={`${products.length} produk tersedia`}
        />
      </div>

      {/* Edit Product Dialog */}
      <EditProductDialog
        product={editProduct}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onUpdate={handleUpdateProduct}
        products={products}
        userRole={role}
      />

      {/* Quick Stock Adjustment Dialog */}
      <Dialog open={stockAdjustDialog} onOpenChange={setStockAdjustDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Sesuaikan Stok</DialogTitle>
          </DialogHeader>
          {stockAdjustProduct && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                {stockAdjustProduct.image_url ? (
                  <img src={stockAdjustProduct.image_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                )}
                <div>
                  <p className="font-semibold">{stockAdjustProduct.name}</p>
                  <p className="text-xs text-muted-foreground">{stockAdjustProduct.barcode}</p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Gudang */}
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label className="text-sm">Gudang</Label>
                    <p className="text-xs text-muted-foreground">
                      Saat ini: {stockAdjustProduct.stock.gudang}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, gudang: prev.gudang - 1 }))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={stockAdjustments.gudang}
                      onChange={(e) => setStockAdjustments(prev => ({ ...prev, gudang: parseInt(e.target.value) || 0 }))}
                      className="w-20 text-center h-8 rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, gudang: prev.gudang + 1 }))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Toko */}
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label className="text-sm">Toko</Label>
                    <p className="text-xs text-muted-foreground">
                      Saat ini: {stockAdjustProduct.stock.toko}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, toko: prev.toko - 1 }))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={stockAdjustments.toko}
                      onChange={(e) => setStockAdjustments(prev => ({ ...prev, toko: parseInt(e.target.value) || 0 }))}
                      className="w-20 text-center h-8 rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, toko: prev.toko + 1 }))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Lainnya */}
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label className="text-sm">Lainnya</Label>
                    <p className="text-xs text-muted-foreground">
                      Saat ini: {stockAdjustProduct.stock.lainnya}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, lainnya: prev.lainnya - 1 }))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={stockAdjustments.lainnya}
                      onChange={(e) => setStockAdjustments(prev => ({ ...prev, lainnya: parseInt(e.target.value) || 0 }))}
                      className="w-20 text-center h-8 rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setStockAdjustments(prev => ({ ...prev, lainnya: prev.lainnya + 1 }))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Preview new stock values */}
              <div className="p-3 bg-primary/5 rounded-xl border border-primary/20">
                <p className="text-xs text-muted-foreground mb-2">Stok baru setelah penyesuaian:</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Gudang</p>
                    <p className="font-bold text-primary">
                      {Math.max(0, stockAdjustProduct.stock.gudang + stockAdjustments.gudang)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Toko</p>
                    <p className="font-bold text-primary">
                      {Math.max(0, stockAdjustProduct.stock.toko + stockAdjustments.toko)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Lainnya</p>
                    <p className="font-bold text-primary">
                      {Math.max(0, stockAdjustProduct.stock.lainnya + stockAdjustments.lainnya)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setStockAdjustDialog(false)} className="rounded-xl">
              Batal
            </Button>
            <Button onClick={handleQuickStockAdjust} className="rounded-xl">
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
