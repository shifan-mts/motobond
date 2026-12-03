export function parsePagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  let limit = Number.parseInt(query.limit, 10) || 20;
  limit = Math.min(100, Math.max(1, limit));
  return { page, limit, skip: (page - 1) * limit };
}

export function buildMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}
