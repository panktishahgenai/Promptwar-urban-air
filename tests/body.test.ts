import { describe, expect, it } from 'vitest';
import { readBodyText } from '../src/body';

const encoder = new TextEncoder();

/** A POST whose body arrives as the given chunks; an `Error` chunk makes the stream fail. */
function streamed(chunks: (Uint8Array | Error)[]): Request {
  const queue = [...chunks];
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = queue.shift();
      if (next === undefined) controller.close();
      else if (next instanceof Error) controller.error(next);
      else controller.enqueue(next);
    },
  });
  return new Request('http://localhost/x', {
    method: 'POST',
    body,
    duplex: 'half',
  } as RequestInit);
}

describe('readBodyText', () => {
  it('returns an empty string when there is no body', async () => {
    const request = new Request('http://localhost/x', { method: 'POST' });
    expect(await readBodyText(request, 100)).toEqual({ ok: true, text: '' });
  });

  it('reads a small body', async () => {
    const request = new Request('http://localhost/x', {
      method: 'POST',
      body: '{"a":1}',
    });
    expect(await readBodyText(request, 100)).toEqual({ ok: true, text: '{"a":1}' });
  });

  it('accepts a body of exactly the limit and rejects one byte more', async () => {
    const exact = new Request('http://localhost/x', {
      method: 'POST',
      body: 'a'.repeat(10),
    });
    const over = new Request('http://localhost/x', {
      method: 'POST',
      body: 'a'.repeat(11),
    });
    expect((await readBodyText(exact, 10)).ok).toBe(true);
    expect(await readBodyText(over, 10)).toEqual({ ok: false, reason: 'tooLarge' });
  });

  it('counts bytes, not characters', async () => {
    const request = new Request('http://localhost/x', {
      method: 'POST',
      body: 'é'.repeat(6),
    });
    expect(await readBodyText(request, 10)).toEqual({ ok: false, reason: 'tooLarge' });
  });

  it('stops reading a stream as soon as it passes the limit', async () => {
    let pulls = 0;
    const endless = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        controller.enqueue(encoder.encode('x'.repeat(50)));
      },
    });
    const request = new Request('http://localhost/x', {
      method: 'POST',
      body: endless,
      duplex: 'half',
    } as RequestInit);
    expect(await readBodyText(request, 120)).toEqual({ ok: false, reason: 'tooLarge' });
    expect(pulls).toBeLessThan(10);
  });

  it('decodes a multi-byte character split across chunks', async () => {
    const bytes = encoder.encode('नई');
    const request = streamed([bytes.slice(0, 2), bytes.slice(2)]);
    expect(await readBodyText(request, 100)).toEqual({ ok: true, text: 'नई' });
  });

  it('reports a stream that fails mid-upload as unreadable', async () => {
    const request = streamed([encoder.encode('{"a"'), new Error('client went away')]);
    expect(await readBodyText(request, 100)).toEqual({ ok: false, reason: 'unreadable' });
  });
});
