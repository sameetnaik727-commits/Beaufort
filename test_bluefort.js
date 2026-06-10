const { Buffer } = require('buffer');

const SBOX = new Uint8Array(256);
const INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const v = ((((i * 73) % 256) ^ 0xA3) + 47) % 256;
  SBOX[i] = v;
  INV_SBOX[v] = i;
}

function expandKey(passphrase) {
  const key = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    const charCode = passphrase.length > 0 ? passphrase.charCodeAt(i % passphrase.length) : 0;
    key[i] = (charCode + i) % 256;
  }
  return key;
}

function rotateLeft32(val, shift) {
  return ((val << shift) | (val >>> (32 - shift))) >>> 0;
}
function rotateRight32(val, shift) {
  return ((val >>> shift) | (val << (32 - shift))) >>> 0;
}

function encrypt(plaintext, passphrase) {
  const key = expandKey(passphrase);
  
  // Pad
  const textBytes = Buffer.from(plaintext, 'utf-8');
  const padLen = 4 - (textBytes.length % 4);
  const data = new Uint8Array(textBytes.length + padLen);
  data.set(textBytes);
  for (let i = 0; i < padLen; i++) data[textBytes.length + i] = padLen;
  
  // S-BOX
  for(let i=0; i<data.length; i++) data[i] = SBOX[data[i]];
  
  // TRANSPOSITION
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
  
  // XOR MIXING
  for(let i=0; i<data.length; i++) data[i] ^= key[i % 16];
  
  // CHAINING
  const IV = new Uint8Array([0x42, 0x4C, 0x55, 0x45]); // "BLUE"
  let prevBlock = IV;
  for(let b=0; b<blocksCount; b++) {
    const offset = b * 4;
    data[offset] ^= prevBlock[0];
    data[offset+1] ^= prevBlock[1];
    data[offset+2] ^= prevBlock[2];
    data[offset+3] ^= prevBlock[3];
    prevBlock = data.slice(offset, offset + 4);
  }
  
  return Buffer.from(data).toString('hex').toUpperCase();
}

function decrypt(hexCipher, passphrase) {
  const key = expandKey(passphrase);
  const data = new Uint8Array(Buffer.from(hexCipher, 'hex'));
  const blocksCount = data.length / 4;
  
  // UN-CHAINING
  const IV = new Uint8Array([0x42, 0x4C, 0x55, 0x45]); // "BLUE"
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
  
  // XOR MIXING
  for(let i=0; i<data.length; i++) data[i] ^= key[i % 16];
  
  // TRANSPOSITION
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
  
  // S-BOX
  for(let i=0; i<data.length; i++) data[i] = INV_SBOX[data[i]];
  
  // Unpad
  const padLen = data[data.length - 1];
  const unpadded = data.slice(0, data.length - padLen);
  
  return Buffer.from(unpadded).toString('utf-8');
}

const pt = "Hello Cyberpunk World!";
const pass = "secret_key_123";
const enc = encrypt(pt, pass);
const dec = decrypt(enc, pass);

console.log("Plaintext:", pt);
console.log("Encrypted:", enc);
console.log("Decrypted:", dec);
console.log("Success:", pt === dec);
