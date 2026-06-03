/**
 * Minimal service-to-service HTTP client built on Node's global fetch.
 * Forwards the caller's Authorization header so downstream services can
 * enforce the same RBAC. Throws AppError-compatible errors on failure.
 */
const { AppError } = require('./errors');

async function request(baseUrl, path, { method = 'GET', token, body, query } = {}) {
  const url = new URL(path, baseUrl);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    }
  }
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new AppError(`Upstream service unreachable: ${baseUrl} (${err.message})`, 503);
  }

  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new AppError(json?.error?.message || `Upstream error ${res.status}`, res.status, json?.error?.details);
  }
  return json;
}

/** Notify helper — fire-and-forget POST to the notification service. */
function makeNotifier(notificationUrl, logger) {
  return async (payload, token) => {
    try {
      await request(notificationUrl, '/notifications', { method: 'POST', token, body: payload });
    } catch (err) {
      // Notifications must never break the primary flow.
      logger?.warn(`Notification dispatch failed: ${err.message}`);
    }
  };
}

module.exports = { request, makeNotifier };
