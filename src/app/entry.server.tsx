import { renderToReadableStream } from "react-dom/server";
import { ServerRouter, type EntryContext } from "react-router";

/**
 * Runs only at build time, to write the pages. React would send long pages in
 * parts that a script puts in place. Without that script, for readers without
 * JavaScript and for crawlers, most of the list would be missing.
 */
export default async function handleRequest(
  request: Request,
  status: number,
  headers: Headers,
  context: EntryContext,
): Promise<Response> {
  const page = await renderToReadableStream(
    <ServerRouter context={context} url={request.url} />,
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  await page.allReady;
  headers.set("Content-Type", "text/html");
  return new Response(page, { status, headers });
}
