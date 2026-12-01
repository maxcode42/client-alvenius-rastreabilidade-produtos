export const AUTH_EVENTS = {
  UNAUTHORIZED: "unauthorized",
  SERVICE_UNAVAILABLE: "service_unavailable",
};

export function dispatchUnauthorized() {
  window.dispatchEvent(new Event(AUTH_EVENTS.UNAUTHORIZED));
}

export function dispatchServiceUnavailable(responseBody) {
  const event = new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
    detail: responseBody,
  });
  window.dispatchEvent(event);
}
