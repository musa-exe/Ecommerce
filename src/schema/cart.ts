import { z  } from 'zod'

export const CreateCartSchema = z.object({
    productId:z.string(),
    quantity: z.string()
})


export const ChangeQuantitySchema = z.object({
    quantity: z.string()
})