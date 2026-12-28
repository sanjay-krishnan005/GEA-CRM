"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): {
  slice: T[];
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(items.length, startIndex + pageSize);
  return {
    slice: items.slice(startIndex, endIndex),
    safePage,
    totalPages,
    startIndex,
    endIndex,
  };
}

export function TablePagination({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextSize: number) => void;
}) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3 text-xs text-[#475569]">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Showing <strong className="text-[#0F172A]">{start}</strong>–
          <strong className="text-[#0F172A]">{end}</strong> of{" "}
          <strong className="text-[#0F172A]">{totalItems}</strong>
        </span>
        {onPageSizeChange && (
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="h-7 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs text-[#0F172A]"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
          className="h-7 rounded-md border-[#E5E7EB] bg-white px-2 text-xs cursor-pointer disabled:opacity-45"
        >
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="px-2 font-medium text-[#0F172A] tabular-nums">
          Page {safePage} of {totalPages}
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
          className="h-7 rounded-md border-[#E5E7EB] bg-white px-2 text-xs cursor-pointer disabled:opacity-45"
        >
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
