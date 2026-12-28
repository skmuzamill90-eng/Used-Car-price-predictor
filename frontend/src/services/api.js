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
    return null;
  }

  const messages = details
    .map((item) => item.msg || item.message)
    .filter(Boolean);

  return messages.length ? messages.join(' ') : null;
}

export async function predictCar(carDetails) {
  if (!API_BASE_URL) {
    throw new ApiError(
      'The API URL is not configured. Set VITE_API_BASE_URL in your frontend environment.',
    );
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(carDetails),
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the prediction service. Check your connection and try again.',
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      'The prediction service returned an invalid response.',
      response.status,
    );
  }

  if (!response.ok) {
    const validationMessage = getValidationMessage(data.detail);
    throw new ApiError(
      validationMessage || data.detail || data.message || 'The prediction request failed.',
      response.status,
      data.detail,
    );
  }

  if (typeof data.predicted_price !== 'number' || !Number.isFinite(data.predicted_price)) {
    throw new ApiError('The prediction service returned an invalid price.');
  }

  return data;
}
