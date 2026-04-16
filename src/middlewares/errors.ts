import { ErrorRequestHandler, NextFunction, Response } from "express";
import { HttpException } from "../exceptions/root";

export const errorMiddleware: ErrorRequestHandler = (
  error: any,
  req: any,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = typeof error?.statusCode === 'number' ? error.statusCode : 500;
  res.status(statusCode).json({
    message: error?.message ?? 'Internal Server Error',
    errorCode: error?.errorCode ?? 3001,
    error: error?.error ?? null,
  });
};