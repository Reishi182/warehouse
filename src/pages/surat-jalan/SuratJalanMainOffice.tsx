
import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import PageSkeleton from '@/components/common/PageSkeleton';
import { useSuratJalanB2B } from '@/hooks/useSuratJalanB2B';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, FileText, CheckCircle, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Product, Customer } from '@/types';
import StatusBadge from '@/components/common/StatusBadge';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNavigate } from 'react-router-dom';

export default function SuratJalanMainOffice() {
    const { user } = useAuth();
    const { suratJalans, createSuratJalan, cancelSuratJalan, isLoading } = useSuratJalanB2B();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isAlertOpen, setIsAlertOpen] = useState(false);
    const navigate = useNavigate();

    // Form State
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [recipientName, setRecipientName] = useState('');
    const [recipientAddress, setRecipientAddress] = useState('');
    const [recipientPhone, setRecipientPhone] = useState('');
    const [recipientEmail, setRecipientEmail] = useState('');
    const [selectedItems, setSelectedItems] = useState<{ productId: string, quantity: number, productName: string }[]>([]);

    // Product Selection State
    const [selectedProduct, setSelectedProduct] = useState<string>('');
    const [quantity, setQuantity] = useState<number>(1);

    // Fetch Customers
    const { data: customers = [] } = useQuery({
        queryKey: ['customers'],
        queryFn: async () => {
            const { data } = await supabase.from('customers').select('*').order('name');
            return data as Customer[];
        }
    });

    // Fetch Products for selection
    const { data: products = [] } = useQuery({
        queryKey: ['products-available'],
        queryFn: async () => {
            const { data } = await supabase.from('products').select('*').gt('stock_gudang', 0);
            return data as Product[];
        }
    });

    if (isLoading) {
        return (
            <MainLayout title="Surat Jalan (B2B)" subtitle="Kelola pengiriman ke pihak luar">
                <PageSkeleton variant="table" />
            </MainLayout>
        );
    }

    // Handle customer selection - auto-fill fields
    const handleCustomerSelect = (customerId: string) => {
        setSelectedCustomerId(customerId);
        const customer = customers.find(c => c.id === customerId);
        if (customer) {
            setRecipientName(customer.name);
            setRecipientAddress(customer.address || '');
            setRecipientPhone(customer.phone || '');
            setRecipientEmail(customer.email || '');
        }
    };

    const handleAddItem = () => {
        if (!selectedProduct || quantity <= 0) return;
        const product = products.find(p => p.id === selectedProduct);
        if (!product) return;

        // Check if already added
        if (selectedItems.find(i => i.productId === selectedProduct)) {
            return;
        }

        setSelectedItems([...selectedItems, {
            productId: selectedProduct,
            quantity: quantity,
            productName: product.name
        }]);

        setSelectedProduct('');
        setQuantity(1);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...selectedItems];
        newItems.splice(index, 1);
        setSelectedItems(newItems);
    };

    const handleSubmit = () => {
        if (!user) return;
        createSuratJalan.mutate({
            recipientName,
            recipientAddress,
            recipientPhone,
            recipientEmail,
            items: selectedItems,
            userId: user.id
        }, {
            onSuccess: () => {
                setDialogOpen(false);
                setIsAlertOpen(true);
                setSelectedCustomerId('');
                setRecipientName('');
                setRecipientAddress('');
                setRecipientPhone('');
                setRecipientEmail('');
                setSelectedItems([]);
            }
        });
    };

    return (
        <MainLayout title="Surat Jalan (B2B)" subtitle="Kelola pengiriman ke pihak luar">
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">Daftar Surat Jalan</h2>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Buat Surat Jalan Baru
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl rounded-3xl">
                            <DialogHeader>
                                <DialogTitle>Buat Surat Jalan B2B</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                {/* Customer Selection */}
                                <div className="space-y-2">
                                    <Label>Pilih Pelanggan</Label>
                                    <Select value={selectedCustomerId} onValueChange={handleCustomerSelect}>
                                        <SelectTrigger className="rounded-xl h-11 bg-white border-gray-200">
                                            <SelectValue placeholder="Pilih Pelanggan..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl max-h-[200px]">
                                            {customers.map(c => (
                                                <SelectItem key={c.id} value={c.id} className="rounded-lg my-1 cursor-pointer">
                                                    {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Auto-filled customer info */}
                                {selectedCustomerId && (
                                    <div className="bg-muted/30 rounded-xl p-4 space-y-3 border border-border">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground mb-1">Nama Penerima</p>
                                                <p className="font-medium">{recipientName}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground mb-1">No. Telepon</p>
                                                <p className="font-medium">{recipientPhone || '-'}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground mb-1">Email</p>
                                                <p className="font-medium">{recipientEmail || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground mb-1">Alamat</p>
                                                <p className="font-medium">{recipientAddress || '-'}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="border-t pt-4">
                                    <h4 className="text-sm font-medium mb-4">Item Pengiriman</h4>
                                    <div className="flex gap-4 items-end mb-4">
                                        <div className="flex-1 space-y-2">
                                            <Label>Produk</Label>
                                            <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                                                <SelectTrigger className="rounded-xl h-11 bg-white border-gray-200">
                                                    <SelectValue placeholder="Pilih Produk..." />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl max-h-[200px]">
                                                    {products.map(p => (
                                                        <SelectItem key={p.id} value={p.id} className="rounded-lg my-1 cursor-pointer">
                                                            {p.name} (Stok: {p.stock.gudang})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="w-32 space-y-2">
                                            <Label>Jumlah</Label>
                                            <Input
                                                type="number"
                                                min={1}
                                                value={quantity}
                                                onChange={(e) => setQuantity(parseInt(e.target.value))}
                                                className="rounded-xl h-11"
                                            />
                                        </div>
                                        <Button onClick={handleAddItem} disabled={!selectedProduct} className="h-11 rounded-xl">
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {selectedItems.length > 0 && (
                                        <div className="border rounded-xl overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Produk</TableHead>
                                                        <TableHead>Jumlah</TableHead>
                                                        <TableHead></TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {selectedItems.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell>{item.productName}</TableCell>
                                                            <TableCell>{item.quantity}</TableCell>
                                                            <TableCell>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleRemoveItem(index)}
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </div>

                                <Button
                                    className="w-full mt-6 rounded-xl"
                                    onClick={handleSubmit}
                                    disabled={!recipientName || selectedItems.length === 0}
                                >
                                    Buat Surat Jalan
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Alert Dialog for Invoice Reminder */}
                <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                    <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                            <AlertDialogTitle>Surat Jalan Berhasil Dibuat!</AlertDialogTitle>
                            <AlertDialogDescription>
                                Apakah Anda ingin langsung membuat <strong>Invoice/Tagihan</strong> untuk surat jalan ini?
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogAction onClick={() => {
                                setIsAlertOpen(false);
                                navigate('/invoices'); // Navigate to Invoices
                            }} className="rounded-xl">
                                Ya, Buat Invoice
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <div className="grid gap-4">
                    {suratJalans.map((sj: any) => (
                        <div key={sj.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                                            <FileText className="h-4 w-4 text-indigo-600" />
                                        </div>
                                        <span className="font-bold text-lg text-gray-900">{sj.number}</span>
                                        <StatusBadge status={sj.status} />
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-gray-900 font-medium">{sj.recipient_name}</span>
                                        <span className="text-gray-400">•</span>
                                        <span className="text-gray-500 text-sm">{sj.recipient_address}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Dibuat: {format(new Date(sj.created_at), 'dd MMM yyyy, HH:mm', { locale: idLocale })}
                                    </p>
                                </div>
                                {sj.status === 'pending_warehouse' && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => cancelSuratJalan.mutate(sj.id)}
                                        className="rounded-lg"
                                    >
                                        Batalkan
                                    </Button>
                                )}
                            </div>

                            <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100">
                                <h4 className="text-xs font-bold uppercase text-gray-400 mb-3 tracking-wider">Item Pengiriman</h4>
                                <ul className="space-y-2">
                                    {sj.items?.map((item: any) => (
                                        <li key={item.id} className="text-sm flex justify-between items-center bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                                            <span className="font-medium text-gray-700">{item.product_name}</span>
                                            <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs font-bold">{item.quantity} unit</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Tracking Steps */}
                            <div className="mt-6 flex items-center justify-between text-sm">
                                <div className={`flex items-center gap-2 ${sj.status !== 'cancelled' ? 'text-green-600' : 'text-gray-400'}`}>
                                    <CheckCircle className="h-4 w-4" />
                                    <span className="font-medium">Dibuat (Main Office)</span>
                                </div>
                                <div className="h-px bg-gray-100 flex-1 mx-4" />

                                <div className={`flex items-center gap-2 ${['processing', 'completed'].includes(sj.status) ? 'text-green-600' : 'text-gray-400'}`}>
                                    {['processing', 'completed'].includes(sj.status) ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                                    <span className="font-medium">Diproses (Gudang)</span>
                                </div>
                                <div className="h-px bg-gray-100 flex-1 mx-4" />

                                <div className={`flex items-center gap-2 ${sj.status === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>
                                    {sj.status === 'completed' ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                                    <span className="font-medium">Terverifikasi (Auditor)</span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {suratJalans.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                            <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                            <p>Belum ada surat jalan B2B</p>
                            <p className="text-sm text-gray-400">Buat surat jalan untuk memulai pengiriman.</p>
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
