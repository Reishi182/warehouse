
import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Download, ChevronLeft, ChevronRight, Plus, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export interface Column<T> {
    header: string;
    accessorKey?: keyof T;
    /** Custom sort key - use when accessorKey doesn't match the sortable field */
    sortKey?: string;
    /** Set to false to disable sorting for this column */
    sortable?: boolean;
    cell?: (item: T) => React.ReactNode;
    className?: string;
}

interface SortConfig {
    key: string;
    direction: 'asc' | 'desc';
}

interface BeautifulTableProps<T> {
    data: T[];
    columns: Column<T>[];
    title?: string;
    subtitle?: string;
    onSearch?: (query: string) => void;
    onAdd?: () => void;
    addButtonLabel?: string;
    itemsPerPage?: number;
    isLoading?: boolean;
    /** Hide the checkbox selection column */
    hideSelection?: boolean;
    /** Hide the export button */
    hideExport?: boolean;
}

/** 
 * Get a nested value from an object using dot notation
 * e.g., getValue(obj, 'stock.gudang') returns obj.stock.gudang
 */
function getValue<T>(item: T, key: string): unknown {
    const keys = key.split('.');
    let value: unknown = item;
    for (const k of keys) {
        if (value === null || value === undefined) return undefined;
        value = (value as Record<string, unknown>)[k];
    }
    return value;
}

export function BeautifulTable<T extends { id: string }>({
    data,
    columns,
    title,
    subtitle,
    onSearch,
    onAdd,
    addButtonLabel = "Add New",
    itemsPerPage = 10,
    isLoading = false,
    hideSelection = false,
    hideExport = false,
}: BeautifulTableProps<T>) {
    const [currentPage, setCurrentPage] = React.useState(1);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedItems, setSelectedItems] = React.useState<Set<string>>(new Set());
    const [sortConfig, setSortConfig] = React.useState<SortConfig | null>(null);

    // Handle sorting
    const handleSort = (column: Column<T>) => {
        // Skip if column is not sortable
        if (column.sortable === false) return;

        // Determine the sort key
        const sortKey = column.sortKey || (column.accessorKey as string);
        if (!sortKey) return;

        setSortConfig(current => {
            if (current?.key === sortKey) {
                // Cycle: asc -> desc -> none
                if (current.direction === 'asc') {
                    return { key: sortKey, direction: 'desc' };
                } else {
                    return null; // Remove sorting
                }
            }
            return { key: sortKey, direction: 'asc' };
        });
    };

    // Get sort icon for a column
    const getSortIcon = (column: Column<T>) => {
        if (column.sortable === false) return null;

        const sortKey = column.sortKey || (column.accessorKey as string);
        if (!sortKey) return null;

        if (sortConfig?.key === sortKey) {
            return sortConfig.direction === 'asc'
                ? <ArrowUp className="w-3 h-3 text-indigo-600" />
                : <ArrowDown className="w-3 h-3 text-indigo-600" />;
        }
        return <ArrowUpDown className="w-3 h-3 opacity-50" />;
    };

    // Handle Search
    const filteredData = React.useMemo(() => {
        if (!searchQuery) return data;
        const lowerQuery = searchQuery.toLowerCase();
        return data.filter((item) =>
            Object.values(item as Record<string, unknown>).some((val) =>
                String(val).toLowerCase().includes(lowerQuery)
            )
        );
    }, [data, searchQuery]);

    // Handle Sorting
    const sortedData = React.useMemo(() => {
        if (!sortConfig) return filteredData;

        return [...filteredData].sort((a, b) => {
            const aValue = getValue(a, sortConfig.key);
            const bValue = getValue(b, sortConfig.key);

            // Handle null/undefined
            if (aValue == null && bValue == null) return 0;
            if (aValue == null) return sortConfig.direction === 'asc' ? 1 : -1;
            if (bValue == null) return sortConfig.direction === 'asc' ? -1 : 1;

            // Handle dates (ISO string format)
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                // Check if it looks like a date
                const aDate = Date.parse(aValue);
                const bDate = Date.parse(bValue);
                if (!isNaN(aDate) && !isNaN(bDate)) {
                    return sortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
                }
            }

            // Handle numbers
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }

            // Handle strings
            const aStr = String(aValue).toLowerCase();
            const bStr = String(bValue).toLowerCase();
            if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredData, sortConfig]);

    // Handle Pagination
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);
    const paginatedData = sortedData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const allIds = new Set(paginatedData.map(item => item.id));
            setSelectedItems(allIds);
        } else {
            setSelectedItems(new Set());
        }
    };

    const handleSelectOne = (id: string, checked: boolean) => {
        const newSelected = new Set(selectedItems);
        if (checked) {
            newSelected.add(id);
        } else {
            newSelected.delete(id);
        }
        setSelectedItems(newSelected);
    };

    // Reset to page 1 when data changes
    React.useEffect(() => {
        setCurrentPage(1);
    }, [data.length]);

    return (
        <div className="space-y-4">
            {/* Container matching standard Shadow and Radius */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">

                {/* Top Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-8 pb-4">
                    <div>
                        <div className="flex items-center gap-3">
                            {title && <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>}
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold">
                                {sortedData.length} Total
                            </span>
                        </div>
                        {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
                    </div>

                    <div className="flex items-center gap-3 mt-4 md:mt-0">
                        {/* Export Button - Outline */}
                        {!hideExport && (
                            <Button variant="outline" className="rounded-xl border-gray-200 text-gray-700 bg-white hover:bg-gray-50 h-10 px-4 font-semibold shadow-sm">
                                <Download className="w-4 h-4 mr-2" />
                                Export
                            </Button>
                        )}

                        {/* Primary Action Button */}
                        {onAdd && (
                            <Button onClick={onAdd} className="rounded-xl h-10 px-6 font-semibold shadow-md">
                                <Plus className="w-4 h-4 mr-2" />
                                {addButtonLabel}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="px-8 pb-6">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search..."
                            className="pl-9 h-10 rounded-xl bg-gray-50 border-gray-200 focus:bg-white transition-all shadow-sm"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                </div>

                {/* Main Table */}
                <div className="w-full overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-white border-b border-gray-100 hover:bg-white">
                                {!hideSelection && (
                                    <TableHead className="w-[50px] pl-8">
                                        <Checkbox
                                            checked={paginatedData.length > 0 && selectedItems.size === paginatedData.length}
                                            onCheckedChange={(checked) => handleSelectAll(!!checked)}
                                            className="rounded-md border-gray-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                                        />
                                    </TableHead>
                                )}
                                {columns.map((col, idx) => (
                                    <TableHead
                                        key={idx}
                                        className={`h-12 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide ${col.className || ''} ${col.sortable !== false && (col.accessorKey || col.sortKey) ? 'cursor-pointer select-none' : ''}`}
                                        onClick={() => handleSort(col)}
                                    >
                                        <div className="flex items-center gap-1 hover:text-gray-600 transition-colors">
                                            {col.header}
                                            {getSortIcon(col)}
                                        </div>
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={columns.length + (hideSelection ? 0 : 1)} className="h-20 pl-8">
                                            <div className="w-full h-6 bg-gray-50 rounded animate-pulse" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((item) => {
                                    const isSelected = selectedItems.has(item.id);
                                    return (
                                        <TableRow
                                            key={item.id}
                                            className={`group border-b border-gray-50 transition-all duration-200 ${isSelected ? 'bg-indigo-50/40 hover:bg-indigo-50/60' : 'hover:bg-gray-50/50'}`}
                                        >
                                            {!hideSelection && (
                                                <TableCell className="pl-8 py-4">
                                                    <Checkbox
                                                        checked={isSelected}
                                                        onCheckedChange={(checked) => handleSelectOne(item.id, !!checked)}
                                                        className={`rounded-md border-gray-300 transition-colors ${isSelected ? 'data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600' : 'data-[state=checked]:bg-indigo-600'}`}
                                                    />
                                                </TableCell>
                                            )}
                                            {columns.map((col, idx) => (
                                                <TableCell key={idx} className={`py-4 text-sm text-gray-600 font-medium ${!hideSelection ? '' : idx === 0 ? 'pl-8' : ''}`}>
                                                    {col.cell ? col.cell(item) : (item as Record<string, unknown>)[col.accessorKey as string] as React.ReactNode}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length + (hideSelection ? 0 : 1)} className="h-48 text-center text-gray-400">
                                        No results found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination Footer */}
                <div className="flex items-center justify-between p-8 pt-6 border-t border-gray-50">
                    <Button
                        variant="ghost"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="text-gray-500 hover:text-gray-900 font-medium text-sm flex items-center gap-1 pl-0 hover:bg-transparent"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                    </Button>

                    <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                            const pageNum = i + 1;
                            const isActive = currentPage === pageNum;
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`w-8 h-8 rounded-full text-xs font-bold transition-all flex items-center justify-center
                                ${isActive
                                            ? 'bg-indigo-50 text-indigo-600'
                                            : 'text-gray-500 hover:bg-gray-50'
                                        }
                            `}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                    </div>

                    <Button
                        variant="ghost"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="text-gray-500 hover:text-gray-900 font-medium text-sm flex items-center gap-1 pr-0 hover:bg-transparent"
                    >
                        Next
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                </div>

                <div className="px-8 pb-4 text-right">
                    <span className="text-xs text-gray-400">
                        Showing <span className="font-medium text-gray-900">{sortedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> of <span className="font-medium text-gray-900">{sortedData.length}</span> results
                    </span>
                </div>
            </div>
        </div>
    );
}
