export interface BluefortStage {
  name: string
  description: string
  inputBytes: Uint8Array
  outputBytes: Uint8Array
  keyBytes?: Uint8Array
}

export interface BluefortResult {
  output: string          // hex string (encrypt) or plaintext (decrypt)
  stages: BluefortStage[] // one per pipeline step
  durationMs: number
}

const SBOX = new Uint8Array(256);
const INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const v = ((((i * 73) % 256) ^ 0xA3) + 47) % 256;
  SBOX[i] = v;
  INV_SBOX[v] = i;
}

const IV = new Uint8Array([0x42, 0x4C, 0x55, 0x45]); // "BLUE"

function expandKey(passphrase: string): Uint8Array {
  const key = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    const charCode = passphrase.length > 0 ? passphrase.charCodeAt(i % passphrase.length) : 0;
    key[i] = (charCode + i) % 256;
  }
  return key;
}

function rotateLeft32(val: number, shift: number): number {
  return ((val << shift) | (val >>> (32 - shift))) >>> 0;
}
function rotateRight32(val: number, shift: number): number {
  return ((val >>> shift) | (val << (32 - shift))) >>> 0;
}

export function encrypt(plaintext: string, passphrase: string): BluefortResult {
  const startMs = Date.now();
  const stages: BluefortStage[] = [];
  
  // 1. KEY EXPANSION
  const key = expandKey(passphrase);
  stages.push({
    name: "KEY EXPANSION",
    description: "Derived a 16-byte numeric key array from the passphrase.",
    inputBytes: new TextEncoder().encode(passphrase),
    outputBytes: new Uint8Array(key),
  });

  // Pad
  const textBytes = new TextEncoder().encode(plaintext);
  const padLen = 4 - (textBytes.length % 4);
  const data = new Uint8Array(textBytes.length + padLen);
  data.set(textBytes);
  for (let i = 0; i < padLen; i++) data[textBytes.length + i] = padLen;

  // 2. SUBSTITUTION (S-BOX)
  const sBoxInput = new Uint8Array(data);
  for(let i=0; i<data.length; i++) data[i] = SBOX[data[i]];
  stages.push({
    name: "SUBSTITUTION (S-BOX)",
    description: "Applied custom S-box transformation to every byte.",
    inputBytes: sBoxInput,
    outputBytes: new Uint8Array(data),
  });

  // 3. TRANSPOSITION
  const transInput = new Uint8Array(data);
  const blocksCount = data.length / 4;
  for(let b=0; b<blocksCount; b++) {
    const shift = (key[b % 16] ^ b) % 8;
    const offset = b * 4;
    let val = (data[offset] << 24) | (data[offset+1] << 16) | (data[offset+2] << 8) | data[offset+3];
    val >>>= 0;
    const rotated = rotateLeft32(val, shift);
    data[offset] = (rotated >>> 24) & 0xFF;
    data[offset+1] = (rotated >>> 16) & 0xFF;
    data[offset+2] = (rotated >>> 8) & 0xFF;
    data[offset+3] = rotated & 0xFF;
  }
  stages.push({
    name: "TRANSPOSITION",
    description: "Split into 4-byte blocks and rotated bits left.",
    inputBytes: transInput,
    outputBytes: new Uint8Array(data),
    keyBytes: new Uint8Array(key),
  });

  // 4. XOR MIXING
  const mixInput = new Uint8Array(data);
  for(let i=0; i<data.length; i++) data[i] ^= key[i % 16];
  stages.push({
    name: "XOR MIXING",
    description: "XORed each byte with the corresponding round key byte.",
    inputBytes: mixInput,
    outputBytes: new Uint8Array(data),
    keyBytes: new Uint8Array(key),
  });

  // 5. CHAINING
  const chainInput = new Uint8Array(data);
  let prevBlock = IV;
  for(let b=0; b<blocksCount; b++) {
    const offset = b * 4;
    data[offset] ^= prevBlock[0];
    data[offset+1] ^= prevBlock[1];
    data[offset+2] ^= prevBlock[2];
    data[offset+3] ^= prevBlock[3];
    prevBlock = data.slice(offset, offset + 4);
  }
  stages.push({
    name: "CHAINING",
    description: "XORed each output block with the previous output block (CBC-style).",
    inputBytes: chainInput,
    outputBytes: new Uint8Array(data),
  });

  // ENCODING
  const hexOutput = Array.from(data).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  
  return {
    output: hexOutput,
    stages,
    durationMs: Date.now() - startMs,
  };
}

export function decrypt(hexCipher: string, passphrase: string): BluefortResult {
  const startMs = Date.now();
  const stages: BluefortStage[] = [];
  
  const key = expandKey(passphrase);
  stages.push({
    name: "KEY EXPANSION",
    description: "Derived a 16-byte numeric key array from the passphrase.",
    inputBytes: new TextEncoder().encode(passphrase),
    outputBytes: new Uint8Array(key),
  });

  const cleanHex = hexCipher.replace(/[^0-9A-Fa-f]/g, '');
  const data = new Uint8Array(cleanHex.length / 2);
  for(let i=0; i<cleanHex.length; i+=2) {
    data[i/2] = parseInt(cleanHex.substring(i, i+2), 16);
  }

  const blocksCount = data.length / 4;

  // 1. UN-CHAINING
  const chainInput = new Uint8Array(data);
  let prevBlock = IV;
  for(let b=0; b<blocksCount; b++) {
    const offset = b * 4;
    const currentCipherBlock = data.slice(offset, offset + 4);
    data[offset] ^= prevBlock[0];
    data[offset+1] ^= prevBlock[1];
    data[offset+2] ^= prevBlock[2];
    data[offset+3] ^= prevBlock[3];
    prevBlock = currentCipherBlock;
  }
  stages.push({
    name: "UN-CHAINING",
    description: "Reversed CBC-style chaining for each block.",
    inputBytes: chainInput,
    outputBytes: new Uint8Array(data),
  });

  // 2. XOR MIXING
  const mixInput = new Uint8Array(data);
  for(let i=0; i<data.length; i++) data[i] ^= key[i % 16];
  stages.push({
    name: "XOR MIXING",
    description: "Reversed XOR mixing with round key.",
    inputBytes: mixInput,
    outputBytes: new Uint8Array(data),
    keyBytes: new Uint8Array(key),
  });

  // 3. TRANSPOSITION
  const transInput = new Uint8Array(data);
  for(let b=0; b<blocksCount; b++) {
    const shift = (key[b % 16] ^ b) % 8;
    const offset = b * 4;
    let val = (data[offset] << 24) | (data[offset+1] << 16) | (data[offset+2] << 8) | data[offset+3];
    val >>>= 0;
    const rotated = rotateRight32(val, shift);
    data[offset] = (rotated >>> 24) & 0xFF;
    data[offset+1] = (rotated >>> 16) & 0xFF;
    data[offset+2] = (rotated >>> 8) & 0xFF;
    data[offset+3] = rotated & 0xFF;
  }
  stages.push({
    name: "TRANSPOSITION",
    description: "Reversed block rotation bits.",
    inputBytes: transInput,
    outputBytes: new Uint8Array(data),
    keyBytes: new Uint8Array(key),
  });

  // 4. SUBSTITUTION (S-BOX)
  const sBoxInput = new Uint8Array(data);
  for(let i=0; i<data.length; i++) data[i] = INV_SBOX[data[i]];
  stages.push({
    name: "SUBSTITUTION (S-BOX)",
    description: "Applied inverse S-box transformation.",
    inputBytes: sBoxInput,
    outputBytes: new Uint8Array(data),
  });

  // Unpad
  const padLen = data[data.length - 1];
  const unpadded = padLen > 0 && padLen <= 4 ? data.slice(0, data.length - padLen) : data;
  
  const textOutput = new TextDecoder().decode(unpadded);

  return {
    output: textOutput,
    stages,
    durationMs: Date.now() - startMs,
  };
}
