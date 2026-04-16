import { Router } from "express";
import { errorHandler } from "../error-handling";
import authMiddleware from "../middlewares/auth";
import { createOrder, getOrderById, listOrders, cancelOrder, listAllOrders, listUserOrders, changeStatus } from "../controllers/orders";
import adminMiddleware from "../middlewares/admin";

const ordersRoutes: Router = Router();

ordersRoutes.post('/', [authMiddleware], errorHandler(createOrder));
ordersRoutes.get('/', [authMiddleware], errorHandler(listOrders));
ordersRoutes.get('/index', [authMiddleware, adminMiddleware], errorHandler(listAllOrders));
ordersRoutes.get('/users/:id', [authMiddleware, adminMiddleware], errorHandler(listUserOrders));
ordersRoutes.put('/status', [authMiddleware, adminMiddleware], errorHandler(changeStatus));
ordersRoutes.get('/:id', [authMiddleware], errorHandler(getOrderById));
ordersRoutes.put('/:id', [authMiddleware], errorHandler(cancelOrder));

export default ordersRoutes;
