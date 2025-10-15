import type { NearConfig } from "../types";

export const config = {
  port: Number(process.env.PORT) || 3000,
  near: {
    rpcUrl: process.env.NEAR_RPC_URL || "https://rpc.testnet.near.org",
    senderAccountId: process.env.NEAR_SENDER_ACCOUNT_ID || "",
    privateKey: process.env.NEAR_PRIVATE_KEY || "",
    networkId: process.env.NEAR_NETWORK_ID || "testnet",
  } as NearConfig,
};

// Validate required environment variables
export function validateConfig(): void {
  const errors: string[] = [];

  if (!config.near.senderAccountId) {
    errors.push("NEAR_SENDER_ACCOUNT_ID is required");
  }

  if (!config.near.privateKey) {
    errors.push("NEAR_PRIVATE_KEY is required");
  }

  if (errors.length > 0) {
    console.error("❌ Configuration errors:");
    errors.forEach((error) => console.error(`  - ${error}`));
    console.error("\nPlease set the required environment variables.");
    process.exit(1);
  }
}

