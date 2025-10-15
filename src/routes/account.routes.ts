import { NearService } from "../services/near.service";
import { validateCreateAccountRequest, ValidationError } from "../utils/validation";
import type { CreateAccountResponse, ErrorResponse } from "../types";

export class AccountRoutes {
  constructor(private nearService: NearService) {}

  async createAccount(req: Request): Promise<Response> {
    try {
      const body = await req.json();
      const { accountId, publicKey } = validateCreateAccountRequest(body);

      console.log(`📝 Creating account: ${accountId}`);

      const exists = await this.nearService.accountExists(accountId);
      if (exists) {
        const errorResponse: ErrorResponse = {
          success: false,
          message: "Account already exists",
        };
        return new Response(JSON.stringify(errorResponse), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const result = await this.nearService.createAccount(accountId, publicKey);

      if (result.result?.status?.Failure) {
        const errorResponse: ErrorResponse = {
          success: false,
          message: "Transaction failed",
          error: result.result.status.Failure,
        };
        return new Response(JSON.stringify(errorResponse), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const successResponse: CreateAccountResponse = {
        success: true,
        message: "Account created successfully",
        transactionHash: result.result?.transaction?.hash,
        result: result.result,
      };

      console.log(`✅ Account created successfully: ${accountId}`);

      return new Response(JSON.stringify(successResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      return this.handleError(error);
    }
  }

  private handleError(error: unknown): Response {
    console.error("❌ Error:", error);

    if (error instanceof ValidationError) {
      const errorResponse: ErrorResponse = {
        success: false,
        message: error.message,
      };
      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const errorResponse: ErrorResponse = {
      success: false,
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    };

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

