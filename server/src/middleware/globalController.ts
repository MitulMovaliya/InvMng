import { Request, Response } from "express";

/**
 * Send a success response
 */
export function sendSuccess(
  res: Response,
  data: any,
  message: string = "Success",
  statusCode: number = 200
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send an error response
 */
export function sendError(
  res: Response,
  error: string,
  statusCode: number = 500,
  details?: any
) {
  return res.status(statusCode).json({
    success: false,
    error,
    details,
  });
}

/**
 * Health check endpoint
 */
export function health(req: Request, res: Response) {
  return sendSuccess(res, {
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  }, "Health check successful");
}

/**
 * Root endpoint
 */
export function root(req: Request, res: Response) {
  return sendSuccess(res, {
    message: "Inventory Management API 🚀",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development",
  }, "Welcome to API");
}
