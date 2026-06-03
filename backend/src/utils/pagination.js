/**
 * Build Spring Data Page-compatible JSON for the existing frontend.
 */
export function buildPageResult(rows, totalElements, page, size) {
  const totalPages = size > 0 ? Math.ceil(totalElements / size) : 0;
  const number = page;
  return {
    content: rows,
    pageable: {
      pageNumber: number,
      pageSize: size,
      sort: { sorted: false, unsorted: true, empty: true },
      offset: number * size,
      paged: true,
      unpaged: false,
    },
    totalElements,
    totalPages,
    last: number >= totalPages - 1,
    size,
    number,
    sort: { sorted: false, unsorted: true, empty: true },
    first: number === 0,
    numberOfElements: rows.length,
    empty: rows.length === 0,
  };
}

/**
 * Parse sort=id,asc|desc with column whitelist.
 */
export function parseSort(sortParam, allowedColumns, defaultColumn = 'id') {
  const parts = String(sortParam || `${defaultColumn},asc`).split(',');
  const column = parts[0]?.trim() || defaultColumn;
  const direction = parts[1]?.trim().toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const safeColumn = allowedColumns.includes(column) ? column : defaultColumn;
  return { column: safeColumn, direction };
}

export function parsePageQuery(query) {
  const page = Math.max(0, parseInt(query.page, 10) || 0);
  const size = Math.min(100, Math.max(1, parseInt(query.size, 10) || 10));
  return { page, size, offset: page * size };
}
