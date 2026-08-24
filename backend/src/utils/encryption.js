import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Derives a 32-byte (256-bit) encryption key from the configured secret.
 */
function getEncryptionKey() {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.ACCESS_TOKEN_SECRET ||
    "default_ultra_secure_encryption_key_salt_32b";
  return crypto.createHash("sha256").update(String(secret)).digest();
}

/**
 * Encrypts a plaintext string using AES-256-GCM.
 * Output format: `iv:authTag:ciphertext` in hex encoding.
 *
 * @param {string} plaintext - The plain text to encrypt (e.g. access token)
 * @returns {string} - The encrypted string format
 */
export function encrypt(plaintext) {
  if (!plaintext || typeof plaintext !== "string") {
    return plaintext;
  }

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error("Encryption failed:", error);
    throw new Error("Failed to encrypt sensitive data.");
  }
}

/**
 * Decrypts an encrypted string (in format `iv:authTag:ciphertext`) using AES-256-GCM.
 *
 * @param {string} encryptedText - The encrypted string to decrypt
 * @returns {string} - The original plaintext
 */
export function decrypt(encryptedText) {
  if (!encryptedText || typeof encryptedText !== "string") {
    return encryptedText;
  }

  // If text does not match the 3-part hex format, return as-is (e.g. legacy/unencrypted)
  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    return encryptedText;
  }

  const [ivHex, authTagHex, encryptedDataHex] = parts;

  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");

    if (iv.length !== IV_LENGTH || authTag.length !== AUTH_TAG_LENGTH) {
      throw new Error("Invalid IV or AuthTag length");
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedDataHex, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Decryption failed:", error.message);
    throw new Error("Failed to decrypt sensitive data.");
  }
}

export default {
  encrypt,
  decrypt,
};
