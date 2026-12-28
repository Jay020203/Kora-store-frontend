import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Pagination as PaginationMeta } from "~/shared/types/api";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, totalPages } = pagination;
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Prev
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            className="pagination__btn"
            onClick={() => onPageChange(1)}
          >
            1
          </button>
          {start > 2 && <span className="muted-text">…</span>}
        </>
      )}

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          className={`pagination__btn${num === page ? " is-active" : ""}`}
          aria-current={num === page ? "page" : undefined}
          onClick={() => onPageChange(num)}
        >
          {num}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="muted-text">…</span>}
          <button
            type="button"
            className="pagination__btn"
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        className="pagination__btn"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
      >
        Next
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
