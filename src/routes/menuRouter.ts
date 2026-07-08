import express from 'express';
import { getMenu, addMenuItem, deleteMenuItem, searchMenuItems, updateMenuItem  } from '../controllers/menuController';
import { verifyToken } from '../middlewares/authMiddleware.ts';
import { authorize } from '../middlewares/roleMiddleware.ts';
import { isRestaurantOwnerOf } from '../middlewares/restaurantOwnerMiddleware.ts';


const router = express.Router();

router.get('/search', searchMenuItems);
router.get('/:restaurantName', getMenu);  



router.post(
  '/items/:restaurantId',
  verifyToken,
  authorize(['restaurant_owner']),
  isRestaurantOwnerOf,
  addMenuItem
);   

router.put(
  '/:restaurantId/items/:itemId',
  verifyToken,
  authorize(['admin','restaurant_owner']),
  isRestaurantOwnerOf,
  updateMenuItem
);

router.delete(
  '/items/:restaurantId/:itemId',
  verifyToken,
  authorize(['restaurant_owner']),
  isRestaurantOwnerOf,
  deleteMenuItem
);








export default router;
