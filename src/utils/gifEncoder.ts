/**
 * Lightweight pure-TypeScript GIF89a animated encoder (supports 64/128-color palettes,
 * variable frame delay, and infinite Netscape 2.0 loop extension) for generating
 * compact, WeChat-compatible animated effect demonstrations without native deps.
 */

export interface GifFrame {
  /** Indexed palette pixel buffer (length === width * height, values 0..paletteSize-1) */
  pixels: Uint8Array;
  /** Frame delay in 10ms units (e.g. 6 = 60ms ≈ 16.6fps) */
  delayCs?: number;
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  const maxTableSize = 4096;

  // Trie stored as flat Int32Array: next[node * 256 + symbol] -> child node or -1
  // For max 128 colors & 4096 entries, use Map for simplicity & fast clearing
  let dict = new Map<number, number>();

  const out: number[] = [];
  let curByte = 0;
  let curBits = 0;

  const emitCode = (code: number) => {
    curByte |= code << curBits;
    curBits += codeSize;
    while (curBits >= 8) {
      out.push(curByte & 0xff);
      curByte >>= 8;
      curBits -= 8;
    }
  };

  const resetDict = () => {
    dict = new Map<number, number>();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  emitCode(clearCode);
  if (indices.length === 0) {
    emitCode(endCode);
    if (curBits > 0) out.push(curByte & 0xff);
    return new Uint8Array(out);
  }

  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = dict.get(key);
    if (hit !== undefined) {
      prefix = hit;
    } else {
      emitCode(prefix);
      if (nextCode < maxTableSize) {
        dict.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        emitCode(clearCode);
        resetDict();
      }
      prefix = k;
    }
  }

  emitCode(prefix);
  emitCode(endCode);
  if (curBits > 0) out.push(curByte & 0xff);
  return new Uint8Array(out);
}

/**
 * Encodes indexed frames + RGB palette (`palette.length === 3 * 2^bits`, max 256 colors)
 * into a standards-compliant looping GIF89a binary buffer.
 */
export function encodeAnimatedGif(
  width: number,
  height: number,
  paletteRgb: Uint8Array,
  frames: GifFrame[],
  defaultDelayCs = 6
): Uint8Array {
  const colorCount = Math.floor(paletteRgb.length / 3);
  let colorBits = 1;
  while (1 << colorBits < colorCount && colorBits < 8) colorBits++;
  const tableSize = 1 << colorBits;
  const minCodeSize = Math.max(2, colorBits);

  const bytes: number[] = [];
  const pushBytes = (...arr: number[]) => {
    for (const b of arr) bytes.push(b & 0xff);
  };
  const pushU16 = (val: number) => {
    bytes.push(val & 0xff, (val >> 8) & 0xff);
  };
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };

  // Header
  pushStr('GIF89a');
  // Logical Screen Descriptor
  pushU16(width);
  pushU16(height);
  // Global Color Table Flag (1) + Color Resolution + Sort(0) + Size of GCT (colorBits - 1)
  pushBytes(0x80 | ((colorBits - 1) << 4) | (colorBits - 1));
  pushBytes(0x00); // Background color index
  pushBytes(0x00); // Pixel aspect ratio

  // Global Color Table (padded to tableSize * 3)
  for (let i = 0; i < tableSize * 3; i++) {
    bytes.push(i < paletteRgb.length ? paletteRgb[i] : 0);
  }

  // Netscape 2.0 Application Extension (infinite loop)
  pushBytes(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  pushBytes(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const frame of frames) {
    const delay = frame.delayCs ?? defaultDelayCs;
    // Graphic Control Extension
    pushBytes(0x21, 0xf9, 0x04, 0x00);
    pushU16(delay);
    pushBytes(0x00, 0x00);

    // Image Descriptor
    pushBytes(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    pushBytes(0x00); // No local color table

    // LZW Image Data
    pushBytes(minCodeSize);
    const lzw = lzwEncode(frame.pixels, minCodeSize);
    for (let offset = 0; offset < lzw.length; offset += 255) {
      const end = Math.min(lzw.length, offset + 255);
      bytes.push(end - offset);
      for (let j = offset; j < end; j++) bytes.push(lzw[j]);
    }
    pushBytes(0x00); // Block terminator
  }

  pushBytes(0x3b); // GIF Trailer
  return new Uint8Array(bytes);
}
