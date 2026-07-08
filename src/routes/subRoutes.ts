import express from 'express';
import restaurantRouter from './restaurantRouter.ts';
import menuRouter from './menuRouter.ts'
import authRouter from './authRouter.ts'; 
import cartRouter from './cartRouter.ts';

const router = express.Router();

router.use('/restaurants', restaurantRouter);
router.use('/menu', menuRouter)
router.use('/auth', authRouter);
router.use('/cart', cartRouter);

export default router;