import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Build a compact, gap-aware list of page numbers (1 … current … total). */
const getPageNumbers = (currentPage, totalPages) => {
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  return [...pages]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);
};

const navButtonClass =
  'inline-flex h-10 items-center gap-1 rounded-full border border-gray-300 px-3 text-sm font-semibold text-gray-700 transition hover:border-primary-600 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Shared, server-side pagination control.
 *
 * Accepts either explicit `page` / `limit` / `total` / `totalPages` props, or a
 * backend `pagination` object ({ page, limit, total, totalPages }). Used across
 * public listing pages and the admin SimpleTable.
 */
const Pagination = ({
  page,
  pagination = {},
  limit,
  total,
  totalPages,
  onPageChange,
  loading = false,
  label = 'results',
  ariaLabel = 'Pagination',
  variant = 'page', // 'page' → "Page X of Y · N label" | 'range' → "Showing A–B of N label"
  hideOnSinglePage = true,
  className = '',
}) => {
  const currentPage = Math.max(1, Number(page ?? pagination.page) || 1);
  const pageSize = Math.max(1, Number(limit ?? pagination.limit) || 10);
  const totalRecords = Math.max(0, Number(total ?? pagination.total) || 0);
  const pages = Math.max(
    1,
    Number(totalPages ?? pagination.totalPages) || Math.ceil(totalRecords / pageSize) || 1,
  );

  if (hideOnSinglePage && pages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, pages);
  const startResult = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endResult = Math.min(currentPage * pageSize, totalRecords);

  const goTo = (nextPage) => {
    if (loading || nextPage < 1 || nextPage > pages || nextPage === currentPage) return;
    onPageChange?.(nextPage);
  };

  return (
    <nav
      aria-label={ariaLabel}
      className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="m-0 text-sm font-medium text-gray-600">
        {variant === 'range' ? (
          <>
            Showing{' '}
            <span className="font-bold text-gray-900">
              {startResult}–{endResult}
            </span>{' '}
            of <span className="font-bold text-gray-900">{totalRecords.toLocaleString()}</span> {label}
          </>
        ) : (
          <>
            Page <span className="font-bold text-gray-900">{currentPage}</span> of{' '}
            <span className="font-bold text-gray-900">{pages}</span>
            {totalRecords > 0 && <span> · {totalRecords.toLocaleString()} {label}</span>}
          </>
        )}
      </p>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => goTo(currentPage - 1)}
          disabled={loading || currentPage <= 1}
          aria-label="Previous page"
          className={navButtonClass}
        >
          <ChevronLeft size={18} />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="flex items-center gap-1">
          {pageNumbers.map((number, index) => {
            const previousNumber = pageNumbers[index - 1];
            const hasGap = index > 0 && number - previousNumber > 1;

            return (
              <span key={number} className="contents">
                {hasGap && (
                  <span aria-hidden="true" className="px-1 text-gray-400">
                    …
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => goTo(number)}
                  disabled={loading || currentPage === number}
                  aria-label={`Go to page ${number}`}
                  aria-current={currentPage === number ? 'page' : undefined}
                  className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold transition ${
                    currentPage === number
                      ? 'bg-primary-700 text-white'
                      : 'border border-gray-200 text-gray-600 hover:border-primary-500 hover:text-primary-800'
                  }`}
                >
                  {number}
                </button>
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(currentPage + 1)}
          disabled={loading || currentPage >= pages}
          aria-label="Next page"
          className={navButtonClass}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
