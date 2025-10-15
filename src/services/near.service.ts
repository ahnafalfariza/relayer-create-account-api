import { jsonRpcTransporter, createClient } from "@saka-labs/near-jsonrpc-client";
import { KeyPairSigner, utils, transactions } from "near-api-js";
import type { NearConfig } from "../types";

export class NearService {
  private client: ReturnType<typeof createClient>;
  private signer: KeyPairSigner;
  private config: NearConfig;

  constructor(config: NearConfig) {
    this.config = config;
    const transporter = jsonRpcTransporter({ endpoint: config.rpcUrl });
    this.client = createClient({ transporter, runtimeValidation: true });
    this.signer = KeyPairSigner.fromSecretKey(config.privateKey as any);
  }

  /**
   * Creates a new NEAR account with the specified account ID and public key
   * @param accountId - The new account ID to create
   * @param publicKey - The public key for the new account
   * @returns Transaction result
   */
  async createAccount(accountId: string, publicKey: string): Promise<any> {
    try {
      const signerPublicKey = await this.signer.getPublicKey();
      const [nonce, blockHash] = await Promise.all([
        this.getAccessKeyNonce(signerPublicKey),
        this.getRecentBlockHash()
      ]);

      const actions = [
        transactions.functionCall(
          "create_account",
          {
            new_account_id: accountId,
            new_public_key: publicKey,
          },
          300000000000000n, // Gas
          BigInt(utils.format.parseNearAmount("0.1") || "0") // Attached deposit
        ),
      ];

      const transaction = transactions.createTransaction(
        this.config.senderAccountId,
        signerPublicKey,
        this.config.networkId,
        nonce,
        actions,
        blockHash
      );

      const [, signedTransaction] = await this.signer.signTransaction(transaction);

      console.log(`📤 Sending transaction to create account: ${accountId}`);
      const result = await this.client.sendTx({
        signedTxBase64: Buffer.from(signedTransaction.encode()).toString("base64"),
        waitUntil: "EXECUTED_OPTIMISTIC",
      });

      return result;
    } catch (error) {
      console.error("❌ Error in createAccount:", error);
      throw error;
    }
  }

  private async getAccessKeyNonce(publicKey: any): Promise<number> {
    const accessKeyResponse = await this.client.queryViewAccessKey({
      publicKey: publicKey.toString(),
      finality: "final",
      accountId: this.config.senderAccountId,

    });
    if (!accessKeyResponse.result) {
      throw new Error("Failed to get access key nonce");
    }

    return (accessKeyResponse.result as any).nonce + 1;
  }

  private async getRecentBlockHash(): Promise<Uint8Array> {
    const recentBlock = await this.client.block({ finality: "final" });
    if (!recentBlock.result) {
      throw new Error("Failed to get recent block hash");
    }
    return utils.serialize.base_decode(recentBlock.result.header.hash);
  }

  async accountExists(accountId: string): Promise<boolean> {
    try {
      const account = await this.client.query({
        requestType: "view_account",
        finality: "final",
        accountId: accountId,
      });
      return !!account.result;
    } catch (error) {
      return false;
    }
  }
}

