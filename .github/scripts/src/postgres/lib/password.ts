const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/**
 * Alphanumeric so the password can be dropped into connection URLs without escaping.
 */
export function generatePassword(length = 40): string {
  // largest multiple of the alphabet size that fits in a byte, to avoid modulo bias
  const limit = 256 - (256 % ALPHABET.length);
  let password = "";

  while (password.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      if (byte < limit && password.length < length) {
        password += ALPHABET[byte % ALPHABET.length];
      }
    }
  }

  return password;
}
