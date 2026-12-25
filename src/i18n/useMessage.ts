import { useCallback } from "react";
import { useIntl } from "react-intl";
import type { MessageId } from "./locale";

type Values = Record<string, string | number>;

/** Typed wrapper: an unknown message id fails the type check. */
export function useMessage(): (id: MessageId, values?: Values) => string {
  const intl = useIntl();
  return useCallback(
    (id, values) => intl.formatMessage({ id }, values),
    [intl],
  );
}
