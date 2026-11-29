/** Reads a request body without ever holding more than a fixed number of bytes of it. */

/** Either the body text, or why it could not be used. */
export type BodyResult =
  { ok: true; text: string } | { ok: false; reason: 'tooLarge' | 'unreadable' };

/**
 * Reads the body as UTF-8 text, stopping as soon as it exceeds the limit. Unlike
 * `request.text()`, a client that streams endlessly (or lies about its length) cannot make
 * the server buffer it all.
 *
 * @param request - The incoming request.
 * @param maxBytes - Most body bytes to accept.
 * @returns The text, `tooLarge` if the limit was passed, or `unreadable` if the stream failed.
 */
export async function readBodyText(
  request: Request,
  maxBytes: number,
): Promise<BodyResult> {
  if (request.body === null) return { ok: true, text: '' };

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = '';

  try {
    let chunk = await reader.read();
    while (!chunk.done) {
      received += chunk.value.byteLength;
      if (received > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: 'tooLarge' };
      }
      text += decoder.decode(chunk.value, { stream: true });
      chunk = await reader.read();
    }
    return { ok: true, text: text + decoder.decode() };
  } catch {
    // The client disconnected mid-upload; the caller reports it as a bad request.
    return { ok: false, reason: 'unreadable' };
  }
}
