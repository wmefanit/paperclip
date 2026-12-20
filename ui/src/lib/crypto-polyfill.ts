const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));

function formatUuidV4(bytes: Uint8Array): string {
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  return (
    `${HEX[bytes[0]!]!}${HEX[bytes[1]!]!}${HEX[bytes[2]!]!}${HEX[bytes[3]!]!}-` +
    `${HEX[bytes[4]!]!}${HEX[bytes[5]!]!}-` +
    `${HEX[bytes[6]!]!}${HEX[bytes[7]!]!}-` +
    `${HEX[bytes[8]!]!}${HEX[bytes[9]!]!}-` +
    `${HEX[bytes[10]!]!}${HEX[bytes[11]!]!}${HEX[bytes[12]!]!}${HEX[bytes[13]!]!}${HEX[bytes[14]!]!}${HEX[bytes[15]!]!}`
  );
}

export function generateFallbackUuid(cryptoObj?: Partial<Crypto>): `${string}-${string}-${string}-${string}-${string}` {
  const bytes = new Uint8Array(16);
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return formatUuidV4(bytes) as `${string}-${string}-${string}-${string}-${string}`;
}

export function installCryptoRandomUuidPolyfill(target: typeof globalThis = globalThis): void {
  const cryptoObj = target.crypto;
  if (!cryptoObj || typeof cryptoObj.randomUUID === "function") return;

  const randomUUID = () => generateFallbackUuid(cryptoObj);
  try {
    Object.defineProperty(cryptoObj, "randomUUID", {
      value: randomUUID,
      configurable: true,
      writable: true,
    });
  } catch {
    (cryptoObj as { randomUUID?: typeof randomUUID }).randomUUID = randomUUID;
  }
}

installCryptoRandomUuidPolyfill();
