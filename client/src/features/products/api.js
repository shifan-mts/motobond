import { apiGetWithMeta, apiGet, apiPatch, apiPost } from '../../lib/api.js';

export function fetchProducts(params) {
  return apiGetWithMeta('/products', params);
}

export function fetchProduct(id) {
  return apiGet(`/products/${id}`);
}

export function createProduct(values) {
  return apiPost('/products', values);
}

export function updateProduct(id, values) {
  return apiPatch(`/products/${id}`, values);
}

export function deactivateProduct(id) {
  return apiPatch(`/products/${id}/deactivate`);
}

export function activateProduct(id) {
  return apiPatch(`/products/${id}/activate`);
}
