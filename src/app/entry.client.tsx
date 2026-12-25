import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { isRouteErrorResponse, type ClientOnErrorFunction } from "react-router";
import { HydratedRouter } from "react-router/dom";
import { loadPostHog, log } from "@/shared/posthog";

/** Errors the router catches never reach the browser's global error handlers. */
const onError: ClientOnErrorFunction = (error) => {
  // Responses thrown on purpose, such as an unknown address, are not failures.
  if (isRouteErrorResponse(error)) return;
  log("error", "route error", {
    error_type: error instanceof Error ? error.name : typeof error,
  });
  void loadPostHog().then((posthog) => posthog?.captureException(error));
};

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter onError={onError} />
    </StrictMode>,
  );
});

void loadPostHog();
log("info", "app started", { locale: document.documentElement.lang });
