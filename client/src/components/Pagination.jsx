import React from 'react';

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = [1];
  let start = Math.max(2, currentPage - 1);
  let end = Math.min(totalPages - 1, currentPage + 1);

  if (currentPage <= 3) {
    start = 2;
    end = 4;
  } else if (currentPage >= totalPages - 2) {
    start = totalPages - 3;
    end = totalPages - 1;
  }

  if (start > 2) {
    pages.push('ellipsis-start');
  }

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (end < totalPages - 1) {
    pages.push('ellipsis-end');
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const items = buildPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Listings pagination"
      className="flex items-center justify-center gap-2 py-4"
    >
      <button
        type="button"
        onClick={() => onPageChange?.(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="w-10 h-10 rounded-full bg-surface-container-lowest text-on-surface font-label-md text-label-md flex items-center justify-center hover:bg-surface-container transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="material-symbols-outlined text-lg">chevron_left</span>
      </button>

      {items.map((item) => {
        if (typeof item === 'string') {
          return (
            <span
              key={item}
              className="px-2 text-outline font-label-md text-label-md select-none"
            >
              ...
            </span>
          );
        }

        const isActive = item === page;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange?.(item)}
            aria-current={isActive ? 'page' : undefined}
            className={`w-10 h-10 rounded-full font-label-md text-label-md flex items-center justify-center transition-colors cursor-pointer ${
              isActive
                ? 'bg-primary text-on-primary shadow-md'
                : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container shadow-sm'
            }`}
          >
            {item}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange?.(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="w-10 h-10 rounded-full bg-surface-container-lowest text-on-surface font-label-md text-label-md flex items-center justify-center hover:bg-surface-container transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="material-symbols-outlined text-lg">chevron_right</span>
      </button>
    </nav>
  );
}
