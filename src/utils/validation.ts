import type { CreateAccountRequest } from "../types";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * Validates NEAR account ID format
 * Account IDs must be:
 * - 2-64 characters
 * - Lowercase letters, digits, or separators (- or _)
 * - Cannot start or end with a separator
 */
export function isValidAccountId(accountId: string): boolean {
  if (!accountId || typeof accountId !== "string") {
    return false;
  }

  const accountIdRegex = /^(([a-z\d]+[-_])*[a-z\d]+\.)*([a-z\d]+[-_])*[a-z\d]+$/;
  return accountId.length >= 2 && accountId.length <= 64 && accountIdRegex.test(accountId);
}

/**
 * Validates NEAR public key format
 * Expected format: ed25519:base58encodedkey
 */
export function isValidPublicKey(publicKey: string): boolean {
  if (!publicKey || typeof publicKey !== "string") {
    return false;
  }

  // NEAR public keys start with ed25519: or secp256k1:
  const publicKeyRegex = /^(ed25519|secp256k1):[A-HJ-NP-Za-km-z1-9]+$/;
  return publicKeyRegex.test(publicKey);
}

/**
 * Validates create account request
 */
export function validateCreateAccountRequest(data: any): CreateAccountRequest {
  if (!data) {
    throw new ValidationError("Request body is required");
  }

  const { accountId, publicKey } = data;

  if (!accountId) {
    throw new ValidationError("accountId is required");
  }

  if (!publicKey) {
    throw new ValidationError("publicKey is required");
  }

  if (!isValidAccountId(accountId)) {
    throw new ValidationError(
      "Invalid accountId format. Must be 2-64 characters, lowercase letters, digits, or separators (- or _)"
    );
  }

  if (!isValidPublicKey(publicKey)) {
    throw new ValidationError(
      "Invalid publicKey format. Expected format: ed25519:base58encodedkey"
    );
  }

  return { accountId, publicKey };
}

