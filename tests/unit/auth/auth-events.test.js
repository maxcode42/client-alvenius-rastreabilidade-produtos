import { dispatchServiceUnavailable, AUTH_EVENTS } from "auth/auth-events";

describe("dispatchServiceUnavailable", () => {
  test("should dispatch SERVICE_UNAVAILABLE event with response body detail", () => {
    const responseBody = {
      action: "Register action failed",
      message: "Database connection error",
    };

    const listener = jest.fn();
    window.addEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);

    dispatchServiceUnavailable(responseBody);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: AUTH_EVENTS.SERVICE_UNAVAILABLE,
        detail: responseBody,
      }),
    );

    window.removeEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);
  });

  test("should dispatch SERVICE_UNAVAILABLE event with undefined response body", () => {
    const listener = jest.fn();
    window.addEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);

    dispatchServiceUnavailable(undefined);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: AUTH_EVENTS.SERVICE_UNAVAILABLE,
        detail: undefined,
      }),
    );

    window.removeEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);
  });

  test("should dispatch SERVICE_UNAVAILABLE event with empty object", () => {
    const responseBody = {};
    const listener = jest.fn();
    window.addEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);

    dispatchServiceUnavailable(responseBody);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: AUTH_EVENTS.SERVICE_UNAVAILABLE,
        detail: responseBody,
      }),
    );

    window.removeEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);
  });

  test("should dispatch SERVICE_UNAVAILABLE event with partial response body", () => {
    const responseBody = {
      action: "Create action",
    };

    const listener = jest.fn();
    window.addEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);

    dispatchServiceUnavailable(responseBody);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: AUTH_EVENTS.SERVICE_UNAVAILABLE,
        detail: responseBody,
      }),
    );

    window.removeEventListener(AUTH_EVENTS.SERVICE_UNAVAILABLE, listener);
  });
});
