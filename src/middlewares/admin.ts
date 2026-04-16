import { NextFunction, Request, Response, RequestHandler } from "express";
import { UnauthorizedException } from "../exceptions/unauthorized";
import { ErrorCodes } from "../exceptions/root";
import { JWT_SECRET } from "../secrets";
import * as jwt from "jsonwebtoken";
import { prismaClient } from "../prisma";

const adminMiddleware: RequestHandler = async (req:Request, res:Response, next:NextFunction) => {
 const user = req.user;
 if (user.role == 'ADMIN') {
  next();
 }
 else {  next(
    new UnauthorizedException("Unauthorized", ErrorCodes.UNAUTHORIZED),
  );
 }
}

export default adminMiddleware;
