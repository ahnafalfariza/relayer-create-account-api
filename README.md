# NEAR Account Creation Relayer API

A high-performance API service built with Bun and TypeScript for creating NEAR blockchain accounts.

## Features

- 🚀 **Fast**: Built on Bun runtime for maximum performance
- 🔒 **Type-Safe**: Full TypeScript support with strict typing
- 🏗️ **Clean Architecture**: Separated concerns with services, routes, and middleware
- ✅ **Validation**: Comprehensive input validation for account IDs and public keys
- 🌐 **CORS Enabled**: Cross-origin resource sharing support
- 📝 **Well-Documented**: Clear code with JSDoc comments

## Prerequisites

- [Bun](https://bun.sh) >= 1.0.0
- NEAR testnet or mainnet account with sufficient balance
- Account private key with access to create sub-accounts

## Installation

```bash
# Install dependencies
bun install
```

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your configuration:
```env
PORT=3000
NEAR_RPC_URL=https://rpc.testnet.near.org
NEAR_NETWORK_ID=testnet
NEAR_SENDER_ACCOUNT_ID=your-account.testnet
NEAR_PRIVATE_KEY=ed25519:your_private_key_here
```

## Running the Server

### Development mode (with hot reload):
```bash
bun dev
```

### Production mode:
```bash
bun start
```

## API Endpoints

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "near": {
    "network": "testnet",
    "senderAccount": "your-account.testnet"
  }
}
```

### Create Account
```http
POST /create-account
Content-Type: application/json

{
  "accountId": "newaccount.testnet",
  "publicKey": "ed25519:H9k5eiU4xXyDQ6bw3m8qQWKC3K8LGLKxN2MqVJ3zQm9s"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "transactionHash": "...",
  "result": { ... }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid accountId format. Must be 2-64 characters...",
  "error": { ... }
}
```

## Project Structure

```
├── src/
│   ├── config/
│   │   └── env.ts              # Environment configuration
│   ├── middleware/
│   │   └── cors.ts             # CORS middleware
│   ├── routes/
│   │   └── account.routes.ts   # Account creation routes
│   ├── services/
│   │   └── near.service.ts     # NEAR blockchain service
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   └── utils/
│       └── validation.ts       # Input validation utilities
├── index.ts                    # Main server entry point
├── package.json
├── tsconfig.json
└── .env.example
```

## Validation Rules

### Account ID
- 2-64 characters
- Lowercase letters, digits, or separators (`-` or `_`)
- Cannot start or end with a separator
- Example: `newaccount.testnet`

### Public Key
- Must start with `ed25519:` or `secp256k1:`
- Followed by base58 encoded key
- Example: `ed25519:H9k5eiU4xXyDQ6bw3m8qQWKC3K8LGLKxN2MqVJ3zQm9s`

## Security Notes

- Never commit `.env` file
- Keep your private key secure
- Use environment variables in production
- Consider implementing rate limiting for production use
- Add authentication/authorization as needed

## Error Handling

The API uses consistent error responses:
- `400`: Validation errors or transaction failures
- `404`: Route not found
- `405`: Method not allowed
- `500`: Internal server errors

## License

MIT
