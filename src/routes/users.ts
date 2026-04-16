import {Router} from "express";
import { errorHandler } from "../error-handling";
import authMiddleware from "../middlewares/auth";
import adminMiddleware from "../middlewares/admin";
import { addAddress, changeUserRole, deleteAddress, getUserById, listAddress, listUsers, updatedUser } from "../controllers/users";
const usersRoutes: Router = Router();

usersRoutes.post("/address", [authMiddleware], errorHandler(addAddress))
usersRoutes.delete("/address/:id", [authMiddleware], errorHandler(deleteAddress))
usersRoutes.get("/address", [authMiddleware], errorHandler(listAddress))


usersRoutes.put("/", [authMiddleware], errorHandler(updatedUser))
usersRoutes.put("/:id/role", [authMiddleware, adminMiddleware], errorHandler(changeUserRole))
usersRoutes.get("/", [authMiddleware, adminMiddleware], errorHandler(listUsers))
usersRoutes.get("/:id", [authMiddleware, adminMiddleware], errorHandler(getUserById))

export default usersRoutes;