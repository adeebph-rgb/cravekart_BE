import { getRestaurantId, getMenuItem, saveMenuItems, createMenuItem, deleteMenuItem as deleteMenuItemDB, searchMenuItems as searchMenuItemsDB,updateMenuItem as updateMenuItemDB, getMenuItemById   } from '../Repository/menuRepository';
import { fetchMenuFromGroq } from '../services/menuServices';
import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.ts';

export const getMenu = async (req:Request, res:Response) => {
  const restaurantName = String(req.params.restaurantName);
  
  const restaurantId = await getRestaurantId(restaurantName);
  if (!restaurantId) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  
  let items = await getMenuItem(restaurantId);

 
  if (!items || items.length === 0) {
    console.log(`No menu found for "${restaurantName}". Generating via Groq AI...`);
    const generatedItems = await fetchMenuFromGroq(restaurantName);
    await saveMenuItems(restaurantId, generatedItems);
    // Fetch items again from the database so they have the actual auto-incremented IDs
    items = await getMenuItem(restaurantId);
  }

  res.json(items);
};

// export const saveMenu = async (req: Request, res: Response) => {
//   const restaurantName = String(req.params.restaurantName);
  
//   const restaurantId = await getRestaurantId(restaurantName);
//   if (!restaurantId) {
//     return res.status(404).json({ error: 'Restaurant not found' });
//   }
  
//   const items = await fetchMenuFromGroq(restaurantName);
//   await saveMenuItems(restaurantId, items);
//   res.json(items);
// };

export const addMenuItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (typeof req.restaurantId !== 'number') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const restaurantId:number = req.restaurantId;
    const { name, price, description, veg } = req.body;

    if (!name || price === undefined || veg === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, price, veg' 
      });
    }

    const menuItem = await createMenuItem(restaurantId, {
      name,
      price: Number(price),
      description,
      veg: Boolean(veg)
    });

    res.status(201).json({ message: 'Menu item added successfully', menuItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add menu item' });
  }
};

export const deleteMenuItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    

    const { itemId } = req.params;

    if (!itemId) {
      return res.status(400).json({ error: 'Item ID required' });
    }

    const deleted = await deleteMenuItemDB(Number(itemId));

    if (deleted === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
};

export const searchMenuItems = async (req: Request, res: Response) => {
  try {
    const { q} = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const items = await searchMenuItemsDB(String(q));
    
    res.json(items);
  } catch (error) {
    console.error('Search menu error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
};

export const updateMenuItem = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.params;
    const { name, price, description, veg } = req.body;

   

    if (!itemId) {
      return res.status(400).json({ error: 'Item ID required' });
    }

    if (typeof req.restaurantId !== 'number') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const restaurantId:number = req.restaurantId;

    
    const menuItem = await getMenuItemById(Number(itemId));
    console.log('Menu item found:', menuItem);

    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }


    if (menuItem.restaurant_id !== restaurantId) {
      return res.status(400).json({ 
        error: 'Menu item does not belong to this restaurant' 
      });
    }

    if (name === undefined && price === undefined && description === undefined && veg === undefined) {
      return res.status(400).json({ 
        error: 'At least one field required to update: name, price, description, veg' 
      });
    }

    
    if (name !== undefined && typeof name !== 'string') {
      return res.status(400).json({ error: 'Name must be a string' });
    }

    if (price !== undefined) {
      const priceNum = Number(price);
      if (isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({ error: 'Price must be a positive number' });
      }
    }

    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({ error: 'Description must be a string' });
    }

    if (veg !== undefined && typeof veg !== 'boolean') {
      return res.status(400).json({ error: 'Veg must be a boolean' });
    }


    const updates: any = {};
    if (name !== undefined) updates.name = name.trim();
    if (price !== undefined) updates.price = Number(price);
    if (description !== undefined) updates.description = description.trim();
    if (veg !== undefined) updates.veg = veg;

    console.log('Updates to apply:', updates);
    console.log('Calling updateMenuItemDB...');

  
    const updatedItem = await updateMenuItemDB(Number(itemId), updates);

    console.log('Update completed:', updatedItem);

    res.json({
      message: 'Menu item updated successfully',
      menuItem: updatedItem
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
};