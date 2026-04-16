import { Router } from 'express';
import { errorHandler } from '../error-handling';
import { createProduct, deleteProduct, getProductById, listProducts, updateProduct, searchProducts } from '../controllers/products';
import authMiddleware from '../middlewares/auth';
import adminMiddleware from '../middlewares/admin';

const productsRoutes: Router = Router();

productsRoutes.post('/', [authMiddleware, adminMiddleware], errorHandler(createProduct));
productsRoutes.get('/', [authMiddleware, adminMiddleware], errorHandler(listProducts));
productsRoutes.get('/search', [authMiddleware], errorHandler(searchProducts));
productsRoutes.get('/:id', [authMiddleware, adminMiddleware], errorHandler(getProductById));
productsRoutes.put('/:id', [authMiddleware, adminMiddleware], errorHandler(updateProduct));
productsRoutes.delete('/:id', [authMiddleware, adminMiddleware], errorHandler(deleteProduct));

export default productsRoutes;
