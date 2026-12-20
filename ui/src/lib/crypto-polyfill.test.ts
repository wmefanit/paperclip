import { describe, expect, it, vi } from "vitest";
import { generateFallbackUuid, installCryptoRandomUuidPolyfill } from "./crypto-polyfill";

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("crypto.randomUUID polyfill", () => {
  it("installs a RFC 4122 v4 fallback when crypto.randomUUID is missing", () => {
    const fakeCrypto: Partial<Crypto> = {
      getRandomValues<T extends ArrayBufferView>(array: T): T {
        const view = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
        for (let i = 0; i < view.length; i += 1) {
          view[i] = (i * 17 + 3) & 0xff;
        }
        return array;
      },
    };
    const fakeGlobal = { crypto: fakeCrypto } as unknown as typeof globalThis;

    installCryptoRandomUuidPolyfill(fakeGlobal);

    expect(typeof fakeCrypto.randomUUID).toBe("function");
    const uuid = fakeCrypto.randomUUID!();
    expect(uuid).toMatch(UUID_V4_RE);
  });

  it("preserves native crypto.randomUUID when already available", () => {
    const nativeFn = vi.fn(() => "00000000-0000-4000-8000-000000000000" as const);
    const fakeGlobal = { crypto: { randomUUID: nativeFn } } as unknown as typeof globalThis;

    installCryptoRandomUuidPolyfill(fakeGlobal);

    expect(fakeGlobal.crypto.randomUUID).toBe(nativeFn);
  });

  it("generates distinct v4 UUIDs even without getRandomValues", () => {
    const first = generateFallbackUuid({});
    const second = generateFallbackUuid({});
    expect(first).toMatch(UUID_V4_RE);
    expect(second).toMatch(UUID_V4_RE);
    expect(first).not.toBe(second);
  });
});
