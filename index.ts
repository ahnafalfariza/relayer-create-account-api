import { config, validateConfig } from "./src/config/env";
import { NearService } from "./src/services/near.service";
import { AccountRoutes } from "./src/routes/account.routes";
import { handleOptions, withCors } from "./src/middleware/cors";

validateConfig();

const nearService = new NearService(config.near);
const accountRoutes = new AccountRoutes(nearService);

const server = Bun.serve({
  port: config.port,
  async fetch(req) {
    const url = new URL(req.url);
    const { pathname, searchParams } = url;

    if (req.method === "OPTIONS") {
      return handleOptions();
    }

    try {
      let response: Response;

      switch (pathname) {
        case "/":
          response = new Response(
            JSON.stringify({
              message: "Relayer Create Account API",
              version: "1.0.0",
              endpoints: {
                health: "GET /health",
                createAccount: "POST /create-account",
              },
            }),
            {
              headers: { "Content-Type": "application/json" },
            }
          );
          break;

        case "/health":
          response = new Response(
            JSON.stringify({
              status: "ok",
              timestamp: new Date().toISOString(),
              near: {
                network: config.near.networkId,
                senderAccount: config.near.senderAccountId,
              },
            }),
            {
              headers: { "Content-Type": "application/json" },
            }
          );
          break;

        case "/create-account":
          if (req.method !== "POST") {
            response = new Response(
              JSON.stringify({
                success: false,
                message: "Method not allowed",
              }),
              {
                status: 405,
                headers: { "Content-Type": "application/json" },
              }
            );
          } else {
            response = await accountRoutes.createAccount(req);
          }
          break;

        default:
          response = new Response(
            JSON.stringify({
              success: false,
              message: "Not Found",
            }),
            {
              status: 404,
              headers: { "Content-Type": "application/json" },
            }
          );
      }

      return withCors(response);
    } catch (error) {
      console.error("❌ Unhandled error:", error);
      const errorResponse = new Response(
        JSON.stringify({
          success: false,
          message: "Internal server error",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
      return withCors(errorResponse);
    }
  },
});

console.log(`
🚀 Server running at http://localhost:${server.port}
📡 NEAR Network: ${config.near.networkId}
🔑 Sender Account: ${config.near.senderAccountId}
`);
