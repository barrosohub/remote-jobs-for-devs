import type { Values } from "./format";
import type { MessageId } from "./locale";
import { useMessage } from "./useMessage";

interface LinkedMessageProps {
  id: MessageId;
  values?: Values;
  /** Draws what the text has between <link> and </link>. */
  link: (text: string) => React.ReactNode;
}

/** A text with one link in it, wherever each language puts it. */
export function LinkedMessage({
  id,
  values,
  link,
}: LinkedMessageProps): React.JSX.Element {
  const [before, linked = "", after] = useMessage()(id, values).split(
    /<\/?link>/,
  );
  return (
    <>
      {before}
      {link(linked)}
      {after}
    </>
  );
}
