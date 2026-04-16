import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodError } from "zod";
import { ErrorCodes, HttpException } from "./exceptions/root";
import { InternalException } from "./exceptions/internal-exceptions";
import { BadRequestException } from "./exceptions/bad.request";

export const errorHandler = (
  method: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler => {
  return (req, res, next) => {
    method(req as Request, res as Response, next)
      .catch((error: any) => {
        let exception: HttpException;

        if (error instanceof HttpException) {
          exception = error;
        } else if (error instanceof ZodError) {
          exception = new BadRequestException('Unprocessable Entity', ErrorCodes.UNPROCESSABLE_ENTITY);
        } else {
          exception = new InternalException(
            "Something Went Wrong",
            error,
            ErrorCodes.INTERNAL_EXCEPTION,
          );
        }

        next(exception);
      });
  };
};