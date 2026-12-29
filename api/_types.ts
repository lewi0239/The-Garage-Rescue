// Minimal request/response types for Vercel Node.js functions in api/.
// Covers only what the handlers use, so we don't need the @vercel/node package.
// The leading underscore stops Vercel from deploying this file as a function:
// https://vercel.com/docs/functions/configuring-functions/advanced-configuration
import type { IncomingHttpHeaders } from "node:http";

export interface ApiRequest {
  method?: string;
  headers: IncomingHttpHeaders;
  // Vercel parses JSON bodies; the handler validates the fields itself.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

export interface ApiResponse {
  status(statusCode: number): ApiResponse;
  json(body: unknown): ApiResponse;
}
