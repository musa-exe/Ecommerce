import { Request, Response } from "express";
import { NotFoundException } from "../exceptions/not-found";
import { ChangeQuantitySchema, CreateCartSchema } from "../schema/cart";
import { prismaClient } from "../prisma";
import { ErrorCodes } from "../exceptions/root";

export const addItemToCart = async (req: Request, res: Response) => {
  const validateData = CreateCartSchema.parse(req.body);
  let product;
  try {
    product = await prismaClient.product.findFirstOrThrow({
      where: { id: Number(validateData.productId) },
    });
  } catch (error) {
    throw new NotFoundException("Product Not Found", ErrorCodes.PRODUCT_NOT_FOUND);
  }
  const cart = await prismaClient.cartItems.create({
    data: {
      userId: req.user.id,
      productId: product.id,
      quantity: Number(validateData.quantity),
    },
  });
  res.json(cart);
};

export const deleteItemFromCart = async (req: Request, res: Response) => {
  await prismaClient.cartItems.delete({
    where: {
      id: Number(req.params.id),
    },
  });
  res.json({ success: true });
};

export const changeQuantity = async (req: Request, res: Response) => {
  const validateData = ChangeQuantitySchema.parse(req.body);
  const updatedCart = await prismaClient.cartItems.update({
    where: {
      id: Number(req.params.id),
    },
    data: {
      quantity: Number(validateData.quantity),
    },
  });
  res.json(updatedCart);
};

export const getCart = async (req: Request, res: Response) => {
  const cart = await prismaClient.cartItems.findMany({
    where: {
      userId: req.user.id,
    },
    include: {
      product: true,
    },
  });
  res.json(cart);
};
