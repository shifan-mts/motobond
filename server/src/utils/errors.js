export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

export function validationError(details, message = 'Validation failed.') {
  return new ApiError(422, 'VALIDATION_ERROR', message, details);
}

export function invalidId(message = 'The provided id is not a valid identifier.') {
  return new ApiError(400, 'INVALID_ID', message);
}

export function notFound(message = 'Resource not found.') {
  return new ApiError(404, 'NOT_FOUND', message);
}

export function duplicateSku(sku) {
  return new ApiError(409, 'DUPLICATE_SKU', `A product with SKU ${sku} already exists.`, {
    sku: 'This SKU is already in use.',
  });
}

export function duplicateName(name) {
  return new ApiError(409, 'DUPLICATE_NAME', `A record named "${name}" already exists.`, {
    name: 'This name is already in use.',
  });
}

export function productInactive(message = 'This product is inactive and cannot be used for stock movements.') {
  return new ApiError(409, 'PRODUCT_INACTIVE', message);
}

export function vendorInactive(message = 'This vendor is inactive and cannot receive stock.') {
  return new ApiError(409, 'VENDOR_INACTIVE', message);
}

export function rollNotAvailable(message = 'This roll is not available.') {
  return new ApiError(409, 'ROLL_NOT_AVAILABLE', message);
}

export function rollProductMismatch(message = 'This roll does not belong to the selected product.') {
  return new ApiError(409, 'ROLL_PRODUCT_MISMATCH', message);
}

export function insufficientRollLength(message, remainingM) {
  return new ApiError(409, 'INSUFFICIENT_ROLL_LENGTH', message, { remainingLengthM: remainingM });
}

export function rateLimited(message = 'Too many requests. Please try again shortly.') {
  return new ApiError(429, 'RATE_LIMITED', message);
}

export function internalError(message = 'Something went wrong.') {
  return new ApiError(500, 'INTERNAL_ERROR', message);
}
