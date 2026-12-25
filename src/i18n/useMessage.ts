import { useCallback } from "react";
import { formatMessage, type Values } from "./format";
import { messages, type MessageId } from "./locale";
import { useLocale } from "./LocaleContext";

/** An unknown message id fails the type check. */
export function useMessage(): (id: MessageId, values?: Values) => string {
  const locale = useLocale();
  return useCallback(
    (id, values = {}) => formatMessage(messages[locale][id], values, locale),
    [locale],
  );
}
