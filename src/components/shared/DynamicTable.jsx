import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    getPaginationRowModel,
    getFilteredRowModel,
    getSortedRowModel,
} from '@tanstack/react-table';
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ArrowUpDown,
    Search,
    Trash2,
} from 'lucide-react';
import { cn } from '../../utils/utils';

const Checkbox = ({ checked, indeterminate, onChange, className, ...rest }) => {
    const ref = useRef(null);

    useEffect(() => {
        if (typeof indeterminate === 'boolean' && ref.current) {
            ref.current.indeterminate = !checked && indeterminate;
        }
    }, [ref, indeterminate, checked]);

    return (
        <input
            type="checkbox"
            ref={ref}
            className={cn(
                "h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer transition-all bg-card",
                className
            )}
            checked={checked}
            onChange={onChange}
            {...rest}
        />
    );
};

const DynamicTable = ({
    data,
    columns,
    isLoading,
    searchPlaceholder = "Search...",
    searchTerm,
    onSearchChange,
    enableSelection = false,
    onSelectionChange,
    bulkActions,
    // Manual props
    manualPagination = false,
    pageCount,
    pageIndex,
    pageSize,
    onPaginationChange,
    manualSorting = false,
    sorting: manualSortingState,
    onSortingChange,
}) => {
    const [globalFilter, setGlobalFilter] = useState('');
    const [sorting, setSorting] = useState([]);
    const [rowSelection, setRowSelection] = useState({});

    const tableColumns = useMemo(() => {
        if (!enableSelection) return columns;

        return [
            {
                id: 'select',
                header: ({ table }) => (
                    <div className="flex items-center justify-center px-1">
                        <Checkbox
                            checked={table.getIsAllPageRowsSelected()}
                            indeterminate={table.getIsSomePageRowsSelected()}
                            onChange={table.getToggleAllPageRowsSelectedHandler()}
                        />
                    </div>
                ),
                cell: ({ row }) => (
                    <div className="flex items-center justify-center px-1">
                        <Checkbox
                            checked={row.getIsSelected()}
                            disabled={!row.getCanSelect()}
                            indeterminate={row.getIsSomeSelected()}
                            onChange={row.getToggleSelectedHandler()}
                        />
                    </div>
                ),
                size: 40,
                enableSorting: false,
            },
            ...columns,
        ];
    }, [columns, enableSelection]);

    const table = useReactTable({
        data,
        columns: tableColumns,
        state: {
            globalFilter: onSearchChange ? searchTerm : globalFilter,
            sorting: onSortingChange ? manualSortingState : sorting,
            rowSelection,
            ...(onPaginationChange && {
                pagination: {
                    pageIndex,
                    pageSize,
                },
            }),
        },
        enableRowSelection: enableSelection,
        onGlobalFilterChange: onSearchChange || setGlobalFilter,
        onSortingChange: onSortingChange || setSorting,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: onPaginationChange,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: !manualPagination ? getPaginationRowModel() : undefined,
        getFilteredRowModel: !onSearchChange ? getFilteredRowModel() : undefined,
        getSortedRowModel: !manualSorting ? getSortedRowModel() : undefined,
        manualPagination,
        manualSorting,
        manualFiltering: !!onSearchChange,
        pageCount,
    });

    useEffect(() => {
        if (onSelectionChange) {
            const selectedRows = table.getSelectedRowModel().flatRows.map(row => row.original);
            onSelectionChange(selectedRows);
        }
    }, [rowSelection, table, onSelectionChange]);

    const selectedRows = table.getSelectedRowModel().flatRows;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        value={(onSearchChange ? searchTerm : globalFilter) ?? ''}
                        onChange={e => onSearchChange ? onSearchChange(e.target.value) : setGlobalFilter(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all bg-card text-foreground placeholder:text-muted-foreground"
                    />
                </div>

                {selectedRows.length > 0 && (
                    <div className="flex items-center space-x-3 bg-primary/5 px-4 py-2 rounded-xl border border-primary/10 animate-in fade-in slide-in-from-top-2 duration-300">
                        <span className="text-sm font-medium text-primary whitespace-nowrap">
                            {selectedRows.length} item{selectedRows.length !== 1 ? 's' : ''} selected
                        </span>
                        <div className="h-4 w-px bg-primary/20" />
                        {bulkActions ? (
                            bulkActions(selectedRows.map(r => r.original))
                        ) : (
                            <button
                                className="flex items-center space-x-1 text-sm font-semibold text-red-600 hover:text-red-700 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span>Delete</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b border-border">
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <th
                                            key={header.id}
                                            className="px-6 py-4 font-semibold text-muted-foreground uppercase tracking-wider"
                                            style={{ width: header.column.columnDef.size }}
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div
                                                    className={cn(
                                                        "flex items-center space-x-2",
                                                        header.column.getCanSort() && "cursor-pointer select-none group"
                                                    )}
                                                    onClick={header.column.getToggleSortingHandler()}
                                                >
                                                    <span className="flex-shrink-0">
                                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                                    </span>
                                                    {header.column.getCanSort() && (
                                                        <div className="flex flex-col">
                                                            <ArrowUpDown className={cn(
                                                                "h-3 w-3 transition-colors",
                                                                header.column.getIsSorted() ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                                            )} />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>

                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={tableColumns.length} className="h-64">
                                        <div className="w-full h-full flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : table.getRowModel().rows.length > 0 ? (
                                table.getRowModel().rows.map(row => (
                                    <tr
                                        key={row.id}
                                        className={cn(
                                            "border-b transition-colors hover:bg-muted/50",
                                            row.getIsSelected() && "bg-primary/5 hover:bg-primary/10"
                                        )}
                                    >
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id} className="px-6 py-4 text-foreground">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={tableColumns.length} className="px-6 py-10 text-center text-muted-foreground">
                                        No results found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table >
                </div >

                {/* Pagination */}
                {/* Pagination */}
                <div className="bg-card px-6 py-4 flex items-center justify-between border-t border-border">
                    <div className="flex-1 flex justify-between sm:hidden">
                        <button
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            className="px-4 py-2 border border-border rounded-md text-sm font-medium disabled:opacity-50 hover:bg-accent hover:text-accent-foreground transition-colors text-foreground"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            className="px-4 py-2 border border-border rounded-md text-sm font-medium disabled:opacity-50 hover:bg-accent hover:text-accent-foreground transition-colors text-foreground"
                        >
                            Next
                        </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div className="flex gap-x-6 items-center">
                            <span className="text-sm text-foreground">
                                Page <span className="font-medium">{table.getState().pagination.pageIndex + 1}</span> of{' '}
                                <span className="font-medium">{table.getPageCount()}</span>
                            </span>
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground font-medium">Show</span>
                                <select
                                    value={manualPagination ? pageSize : table.getState().pagination.pageSize}
                                    onChange={e => {
                                        if (manualPagination) {
                                            onPaginationChange?.({ pageIndex, pageSize: Number(e.target.value) });
                                        } else {
                                            table.setPageSize(Number(e.target.value))
                                        }
                                    }}
                                    className="border border-border rounded-lg text-sm px-2 py-1 outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all bg-card text-foreground cursor-pointer"
                                >
                                    {[10, 20, 30, 40, 50].map(pageSize => (
                                        <option key={pageSize} value={pageSize}>
                                            {pageSize}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                className="p-2 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground disabled:opacity-50 transition-colors cursor-pointer text-foreground"
                                onClick={() => table.setPageIndex(0)}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <ChevronsLeft className="h-4 w-4" />
                            </button>
                            <button
                                className="p-2 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground disabled:opacity-50 transition-colors cursor-pointer text-foreground"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                className="p-2 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground disabled:opacity-50 transition-colors cursor-pointer text-foreground"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                            <button
                                className="p-2 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground disabled:opacity-50 transition-colors cursor-pointer text-foreground"
                                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                disabled={!table.getCanNextPage()}
                            >
                                <ChevronsRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DynamicTable;

