import dotenv from 'dotenv';
import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

dotenv.config();

export const prismaClient = process.env.PRISMA_ACCELERATE_URL
  ? new PrismaClient({ log: ['query'], accelerateUrl: process.env.PRISMA_ACCELERATE_URL })
  : new PrismaClient({
      log: ['query'],
      adapter: new PrismaPg(process.env.DATABASE_URL as string),
    });
