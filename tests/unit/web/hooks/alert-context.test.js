import { renderHook, act } from "@testing-library/react";

import { AlertProvider, useAlert } from "hooks/alert-context";

describe("AlertProvider / useAlert", () => {
  describe("Anonymous context (without provider)", () => {
    test("should throw error when used outside AlertProvider", () => {
      const consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => {
        renderHook(() => useAlert());
      }).toThrow("useAlert must be used inside AlertProvider");

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Default context (with provider)", () => {
    function setup() {
      return renderHook(() => useAlert(), {
        wrapper: ({ children }) => <AlertProvider>{children}</AlertProvider>,
      });
    }

    test("should provide default initial state", () => {
      const { result } = setup();

      expect(result.current.isOpen).toBe(false);
      expect(result.current.title).toBe("");
      expect(result.current.message).toBe("");
      expect(result.current.type).toBe("info");
      expect(typeof result.current.action).toBe("function");
      expect(typeof result.current.actionClose).toBe("function");
      expect(typeof result.current.showAlert).toBe("function");
      expect(typeof result.current.closeAlert).toBe("function");
    });

    test("should open the alert and set fields when calling showAlert", () => {
      const { result } = setup();
      const actionMock = jest.fn();
      const actionCloseMock = jest.fn();

      act(() => {
        result.current.showAlert({
          title: "Title",
          message: "Message",
          type: "success",
          action: actionMock,
          actionClose: actionCloseMock,
        });
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.title).toBe("Title");
      expect(result.current.message).toBe("Message");
      expect(result.current.type).toBe("success");
      expect(result.current.action).toBe(actionMock);
      expect(result.current.actionClose).toBe(actionCloseMock);
    });

    test("should reset omitted fields to defaults when showAlert is called without them", () => {
      const { result } = setup();
      const actionMock = jest.fn();
      const actionCloseMock = jest.fn();
      const contentMock = { custom: "content" };

      act(() => {
        result.current.showAlert({
          title: "Title",
          message: "Message",
          type: "success",
          action: actionMock,
          actionClose: actionCloseMock,
          content: contentMock,
        });
      });

      expect(result.current.title).toBe("Title");
      expect(result.current.message).toBe("Message");
      expect(result.current.type).toBe("success");
      expect(result.current.action).toBe(actionMock);
      expect(result.current.actionClose).toBe(actionCloseMock);
      expect(result.current.content).toBe(contentMock);

      // Calling showAlert with empty object should reset all fields to defaults
      act(() => {
        result.current.showAlert({});
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.title).toBe("Informação");
      expect(result.current.message).toBe("");
      expect(result.current.type).toBe("info");
      expect(result.current.content).toBe(null);
      // action and actionClose should be noop functions
      expect(() => {
        act(() => {
          result.current.action();
          result.current.actionClose();
        });
      }).not.toThrow();
    });

    test("should fallback action and actionClose to a no-op when called with falsy values", () => {
      const { result } = setup();

      act(() => {
        result.current.showAlert({
          action: null,
          actionClose: null,
        });
      });

      expect(() => {
        act(() => {
          result.current.action();
          result.current.actionClose();
        });
      }).not.toThrow();
    });

    test("should open the alert without any field when showAlert is called without arguments", () => {
      const { result } = setup();

      act(() => {
        result.current.showAlert();
      });

      expect(result.current.isOpen).toBe(true);
    });

    test("should close the alert when calling closeAlert", () => {
      const { result } = setup();
      const actionMock = jest.fn();
      const contentMock = { custom: "content" };

      act(() => {
        result.current.showAlert({
          title: "Title",
          action: actionMock,
          content: contentMock,
        });
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.content).toBe(contentMock);
      expect(result.current.action).toBe(actionMock);

      act(() => {
        result.current.closeAlert();
      });

      expect(result.current.isOpen).toBe(false);
      expect(result.current.content).toBe(null);
      // action and actionClose should be reset to noop
      expect(() => {
        act(() => {
          result.current.action();
          result.current.actionClose();
        });
      }).not.toThrow();
    });

    test("should allow updating state directly through setters", () => {
      const { result } = setup();

      act(() => {
        result.current.setIsOpen(true);
        result.current.setTitle("Direct Title");
        result.current.setMessage("Direct Message");
        result.current.setType("error");
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.title).toBe("Direct Title");
      expect(result.current.message).toBe("Direct Message");
      expect(result.current.type).toBe("error");
    });
  });
});
