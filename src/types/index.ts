export interface CreateAccountRequest {
  accountId: string;
  publicKey: string;
}

export interface CreateAccountResponse {
  success: boolean;
  message: string;
  transactionHash?: string;
  result?: any;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error?: any;
}

export interface NearConfig {
  rpcUrl: string;
  senderAccountId: string;
  privateKey: string;
  networkId: string;
}

