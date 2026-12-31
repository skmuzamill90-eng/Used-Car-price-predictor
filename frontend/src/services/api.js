const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = null, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function getValidationMessage(details) {
  if (!Array.isArray(details)) {
    return typeof details === 'string' ? details : null;
  }

  const messages = details
    .map((item) => item.msg || item.message)
    .filter(Boolean);

  return messages.length ? messages.join(' ') : null;
}

async function requestJson(path, options = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      'The API URL is not configured. Set VITE_API_BASE_URL in your frontend environment.',
    );
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new ApiError(
      'Unable to connect to the prediction service. Check your connection and try again.',
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('The prediction service returned an invalid response.', response.status);
  }

  if (!response.ok) {
    const message = getValidationMessage(data.detail)
      || data.detail
      || data.message
      || 'The request failed.';
    throw new ApiError(message, response.status, data.detail);
  }

  return data;
}

function get(path, signal) {
  return requestJson(path, { signal });
}

export async function getBrands(signal) {
  const data = await get('/cars/brands', signal);
  return data.brands;
}

export async function getModels(brand, signal) {
  const data = await get(`/cars/models/${encodeURIComponent(brand)}`, signal);
  return data.models;
}

export async function getVariants(brand, model, signal) {
  const data = await get(
    `/cars/variants/${encodeURIComponent(brand)}/${encodeURIComponent(model)}`,
    signal,
  );
  return data.variants;
}

export async function getOptions(signal) {
  return get('/cars/options', signal);
}

export async function predictCar(carDetails) {
  const data = await requestJson('/predict', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(carDetails),
  });

  if (typeof data.predicted_price !== 'number' || !Number.isFinite(data.predicted_price)) {
    throw new ApiError('The prediction service returned an invalid price.');
  }

  return data;
}
