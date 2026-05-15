// =============================================================
// VIEW TRANSITIONS — thin wrapper over document.startViewTransition.
//
// Chrome 111+ / Edge 111+ ship the API natively. Firefox and Safari
// (as of mid-2025) do not — those clients fall straight through to
// the synchronous callback, i.e. standard Next-router navigation,
// with zero overhead and zero animation.
//
// Returns the ViewTransition object (or null on fallback) so the
// caller can attach `.ready` / `.finished` handlers if needed.
// =============================================================

export const supportsViewTransitions = () =>
  typeof document !== "undefined" &&
  typeof document.startViewTransition === "function";

export const startTransition = (callback) => {
  if (!supportsViewTransitions()) {
    callback();
    return null;
  }
  try {
    return document.startViewTransition(callback);
  } catch {
    callback();
    return null;
  }
};
