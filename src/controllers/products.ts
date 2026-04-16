import { Request, Response } from "express";
import { prismaClient } from "../prisma";
import { ErrorCodes } from "../exceptions/root";
import { NotFoundException } from "../exceptions/not-found";

const normalizeTags = (tags: unknown): string => {
  if (Array.isArray(tags)) {
    return tags.join('.');
  }
  if (typeof tags === 'string') {
    return tags;
  }
  return '';
};

export const createProduct = async (req: Request, res: Response) => {
  const product = await prismaClient.product.create({
    data: {
      ...req.body,
      tags: normalizeTags(req.body.tags),
    },
  });
  res.json(product);
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
    }

    const data = { ...req.body } as any;
    if (data.tags) {
      data.tags = normalizeTags(data.tags);
    }

    const updatedProduct = await prismaClient.product.update({
      where: { id: productId },
      data,
    });
    res.json(updatedProduct);
  } catch (error) {
    throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
    }

    await prismaClient.product.delete({
      where: { id: productId },
    });

    res.json({ success: true });
  } catch (error) {
    throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
  }
};

export const listProducts = async (req: Request, res: Response) => {
  const count = await prismaClient.product.count();
  const skip = typeof req.query.skip === 'string' ? Number(req.query.skip) : 0;
  const products = await prismaClient.product.findMany({
    skip: Number.isNaN(skip) ? 0 : skip,
    take: 5,
  });
  res.json({ count, data: products });
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
    }

    const product = await prismaClient.product.findFirstOrThrow({
      where: { id: productId },
    });
    res.json(product);
  } catch (error) {
    throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
  }
};

export const searchProducts = async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q) {
    return res.json([]);
  }

  const products = await prismaClient.product.findMany({
    // where: {
    //   OR: [
    //     { name: { search: q } },
    //     { description: { search: q } },
    //     { tags: { search: q } },
    //   ],
    // },
  });
  res.json(products);
};
