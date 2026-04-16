import { Request, Response } from "express";
import { prismaClient } from "../prisma";
import { NotFoundException } from "../exceptions/not-found";
import { ErrorCodes } from "../exceptions/root";
import { BadRequestException } from "../exceptions/bad.request";

export const createOrder = async (req: Request, res: Response) => {
  return await prismaClient.$transaction(async (tx) => {
    const cartItems = await tx.cartItems.findMany({
      where: { userId: req.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return res.json({ message: "Cart is Empty" });
    }

    const price = cartItems.reduce<number>((prev, current) => {
      return prev + Number(current.quantity) * Number(current.product.price);
    }, 0);

    const address = await tx.address.findFirst({
      where: {
        id: req.user.defaultShippingAddress ?? undefined,
      },
    });

    if (!address) {
      throw new NotFoundException("Default shipping address not found", ErrorCodes.ADDRESS_NOT_FOUND);
    }

    const formattedAddress = `${address.lineOne}${address.lineTwo ? `, ${address.lineTwo}` : ''}, ${address.city}, ${address.country} - ${address.pincode}`;

    const order = await tx.order.create({
      data: {
        userId: req.user.id,
        netAmount: price,
        address: formattedAddress,
        products: {
          create: cartItems.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
    });

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
      },
    });

    await tx.cartItems.deleteMany({
      where: { userId: req.user.id },
    });

    return res.json(order);
  });
};

export const listOrders = async (req: Request, res: Response) => {
  const orders = await prismaClient.order.findMany({
    where: {
      userId: req.user.id,
    },
  });
  res.json(orders);
};

export const cancelOrder = async (req: Request, res: Response) => {
  try {
    const order = await prismaClient.order.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        status: 'CANCELLED',
      },
    });

    await prismaClient.orderEvent.create({
      data: {
        orderId: order.id,
        status: 'CANCELLED',
      },
    });

    res.json(order);
  } catch (error) {
    throw new NotFoundException('Order not found', ErrorCodes.ORDER_DOES_NOT_FOUND);
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    if (Number.isNaN(orderId)) {
      throw new NotFoundException('Order not found', ErrorCodes.ORDER_DOES_NOT_FOUND);
    }

    const whereClause = req.user.role === 'ADMIN'
      ? { id: orderId }
      : { id: orderId, userId: req.user.id };

    const order = await prismaClient.order.findFirstOrThrow({
      where: whereClause,
      include: {
        products: true,
        events: true,
      },
    });
    res.json(order);
  } catch (error) {
    throw new NotFoundException('Order not found', ErrorCodes.ORDER_DOES_NOT_FOUND);
  }
};

export const listAllOrders = async (req: Request, res: Response) => {
  const skip = typeof req.query.skip === 'string' ? Number(req.query.skip) : 0;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const orders = await prismaClient.order.findMany({
    where: status ? { status: status as any } : {},
    skip: Number.isNaN(skip) ? 0 : skip,
    take: 5,
  });

  res.json(orders);
};

export const changeStatus = async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.body.id);
    if (Number.isNaN(orderId)) {
      throw new BadRequestException('Invalid order id', ErrorCodes.UNPROCESSABLE_ENTITY);
    }

    const order = await prismaClient.order.update({
      where: {
        id: orderId,
      },
      data: {
        status: req.body.status,
      },
    });

    await prismaClient.orderEvent.create({
      data: {
        orderId: order.id,
        status: req.body.status,
      },
    });

    res.json(order);
  } catch (error) {
    throw new NotFoundException('Order not found', ErrorCodes.ORDER_DOES_NOT_FOUND);
  }
};

export const listUserOrders = async (req: Request, res: Response) => {
  const skip = typeof req.query.skip === 'string' ? Number(req.query.skip) : 0;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const whereClause: any = { userId: Number(req.params.id) };
  if (status) {
    whereClause.status = status;
  }

  const orders = await prismaClient.order.findMany({
    where: whereClause,
    skip: Number.isNaN(skip) ? 0 : skip,
    take: 5,
  });

  res.json(orders);
};
