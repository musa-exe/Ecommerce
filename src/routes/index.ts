import {Router} from 'express'
import authRoutes from './auth'
import productsRoutes from './product'
import usersRoutes from './users'
import fileRoutes from './file';

const rootRouter:Router = Router()

rootRouter.use("/auth",authRoutes)
rootRouter.use("/products",productsRoutes)
rootRouter.use("/address", usersRoutes)
rootRouter.use('/files', fileRoutes);

export default rootRouter