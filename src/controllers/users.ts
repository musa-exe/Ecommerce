import { Request, Response } from "express";
import { AddressSchema, UpdateUserSchema } from "../schema/users";
import { prismaClient } from "../prisma";
import { NotFoundException } from "../exceptions/not-found";
import { ErrorCodes } from "../exceptions/root";
import { BadRequestException } from "../exceptions/bad.request";

export const addAddress = async (req: Request, res: Response) => {
  AddressSchema.parse(req.body);

  const address = await prismaClient.address.create({
    data: {
      ...req.body,
      userId: req.user.id,
    },
  });
  res.json(address);
};

export const deleteAddress = async (req: Request, res: Response) => {
  try {
    const address = await prismaClient.address.findFirstOrThrow({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
    });

    await prismaClient.address.delete({
      where: { id: address.id },
    });

    res.json({ success: true });
  } catch (error) {
    throw new NotFoundException("Address Not Found", ErrorCodes.ADDRESS_NOT_FOUND);
  }
};

export const listAddress = async (req: Request, res: Response) => {
  const addresses = await prismaClient.address.findMany({
    where: {
      userId: req.user.id,
    },
  });
  res.json(addresses);
};

export const updatedUser = async (req: Request, res: Response) => {
  const validatedData = UpdateUserSchema.parse(req.body);

  let shippingAddress: { userId: number } | null = null;
  let billingAddress: { userId: number } | null = null;

  if (validatedData.defaultShippingAddress) {
    try {
      shippingAddress = await prismaClient.address.findFirstOrThrow({
        where: {
          id: validatedData.defaultShippingAddress,
        },
      });
    } catch (error) {
      throw new NotFoundException("Address Not Found", ErrorCodes.ADDRESS_NOT_FOUND);
    }

    if (shippingAddress.userId !== req.user.id) {
      throw new BadRequestException(
        "Address Does Not Belong to User",
        ErrorCodes.ADDRESS_DOES_NOT_BELONG_TO_USER,
      );
    }
  }

  if (validatedData.defaultBillingAddress) {
    try {
      billingAddress = await prismaClient.address.findFirstOrThrow({
        where: {
          id: validatedData.defaultBillingAddress,
        },
      });
    } catch (error) {
      throw new NotFoundException("Address Not Found", ErrorCodes.ADDRESS_NOT_FOUND);
    }

    if (billingAddress.userId !== req.user.id) {
      throw new BadRequestException(
        "Address Does Not Belong to User",
        ErrorCodes.ADDRESS_DOES_NOT_BELONG_TO_USER,
      );
    }
  }

  const userUpdateData: any = {};
  if (validatedData.name !== undefined) {
    userUpdateData.name = validatedData.name;
  }
  if (validatedData.defaultShippingAddress !== undefined) {
    userUpdateData.defaultShippingAddress = validatedData.defaultShippingAddress;
  }
  if (validatedData.defaultBillingAddress !== undefined) {
    userUpdateData.defaultBillingAddress = validatedData.defaultBillingAddress;
  }

  const updatedUser = await prismaClient.user.update({
    where: {
      id: req.user.id,
    },
    data: userUpdateData,
  });

  res.json(updatedUser);
};

export const listUsers = async (req: Request, res: Response) => {
  const skip = typeof req.query.skip === 'string' ? Number(req.query.skip) : 0;
  const users = await prismaClient.user.findMany({
    skip: Number.isNaN(skip) ? 0 : skip,
    take: 5,
  });
  res.json(users);
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await prismaClient.user.findFirstOrThrow({
      where: {
        id: Number(req.params.id),
      },
      include: {
        addresses: true,
      },
    });
    res.json(user);
  } catch (error) {
    throw new NotFoundException("User Not Found", ErrorCodes.USER_NOT_FOUND);
  }
};

export const changeUserRole = async (req: Request, res: Response) => {
  try {
    const user = await prismaClient.user.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        role: req.body.role,
      },
      include: {
        addresses: true,
      },
    });
    res.json(user);
  } catch (error) {
    throw new NotFoundException("User Not Found", ErrorCodes.USER_NOT_FOUND);
  }
};
