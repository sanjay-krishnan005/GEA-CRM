"use client";

import React, { useMemo, useState } from "react";
import { flexRender, type RowData, type SortingState } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import { ArrowUpDown, Search } from "lucide-react";

export type CrmColumnDef<TData extends RowData> = LegacyColumnDef<TData, unknown>;
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/common/state-panels";
import { cn } from "cn";

interface DataTableProps<TData extends RowData> {
  title?: string;
  subtitle?: string;
  data: TData[];
  columns: CrmColumnDef<TData>[];
  searchPlaceholder?: string;
  filterTabs?: Array<{ label: string; value: string }>;
  getRowFilterValue?: (row: TData) => string;
  headerAction?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<TData extends RowData>({
  title,
  subtitle,
  data,
  columns,
  searchPlaceholder = "Filter records...",
  filterTabs,
  getRowFilterValue,
  headerAction,
  emptyTitle = "No matching records",
  emptyDescription = "Adjust your search or status filter to view records.",
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredData = useMemo(() => {
    if (!filterTabs || activeTab === "all" || !getRowFilterValue) {
      return data;
    }
    return data.filter((row) => getRowFilterValue(row) === activeTab);
  }, [data, filterTabs, activeTab, getRowFilterValue]);

  const table = useLegacyTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="crm-card rounded-2xl overflow-hidden">
      {(title || searchPlaceholder || filterTabs || headerAction) && (
        <div className="flex flex-col gap-4 border-b border-[#E8E8E6] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {title && (
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#171717]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[#777777]">{subtitle}</p>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#777777]" />
                <Input
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 rounded-xl border-[#E8E8E6] bg-[#F8F8F6] pl-8 text-xs focus-visible:bg-white"
                />
              </div>
              {headerAction}
            </div>
          </div>

          {filterTabs && filterTabs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {filterTabs.map((tab) => {
                const isSelected = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setActiveTab(tab.value)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[#171717] text-white"
                        : "bg-[#F4F4F2] text-[#555553] hover:bg-[#EAEAE7]"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {table.getRowModel().rows.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            className="border-0 shadow-none bg-transparent py-8"
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-[#E8E8E6] bg-[#FAFAF8] hover:bg-[#FAFAF8]"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <TableHead
                        key={header.id}
                        className="h-10 px-5 text-[11px] font-semibold uppercase tracking-wider text-[#777777]"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 hover:text-[#171717] cursor-pointer"
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            <ArrowUpDown className="size-3 opacity-60" />
                          </button>
                        ) : (
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="border-b border-[#E8E8E6]/70 last:border-b-0 transition-colors hover:bg-[#F9F9F7]"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="px-5 py-3.5 text-sm text-[#171717]"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
