import pool from '../db'

export const getRestaurantId = async (restaurantName: string) =>{
    const result = await pool.query(
        'SELECT id FROM restaurants WHERE name = $1',
        [restaurantName]
    );
    return result.rows.length > 0? result.rows[0].id: null;
}

export const getMenuItem = async (restaurantId: number) =>{
    const result = await pool.query(
        'SELECT * FROM menu_items WHERE restaurant_id = $1',
        [restaurantId]
    );
    return result.rows
}

export const saveMenuItems = async(restaurantId: number, items: any[]) =>{
    for(const item of items){
        await pool.query(
            'INSERT INTO menu_items (restaurant_id, name, price, description, veg) VALUES ($1, $2, $3, $4, $5)',
            [restaurantId, item.name, item.price, item.description, item.veg]
        )
    }
}


export const createMenuItem = async (restaurantId: number, item: {
  name: string;
  price: number;
  description?: string;
  veg: boolean;
}) => {
  const result = await pool.query(
    'INSERT INTO menu_items (restaurant_id, name, price, description, veg) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [restaurantId, item.name, item.price, item.description || '', item.veg]
  );
  return result.rows[0];
}

export const deleteMenuItem = async (itemId: number) => {
  const result = await pool.query(
    'DELETE FROM menu_items WHERE id = $1',
    [itemId]
  );
  return result.rowCount;
}

export const getMenuItemById = async (itemId: number) => {
  const result = await pool.query(
    'SELECT * FROM menu_items WHERE id = $1',
    [itemId]
  );
  return result.rows[0] || null;
}


export const searchMenuItems = async (query: string, restaurantId?: number) => {
  let sql = `SELECT * FROM menu_items WHERE name ILIKE $1 OR description ILIKE $1 ORDER BY name ASC`;
  let params: any[] = [`%${query}%`];


  const result = await pool.query(sql, params);
  return result.rows;
}

export const updateMenuItem = async (itemId: number, updates: {
  name?: string;
  price?: number;
  description?: string;
  veg?: boolean;
}) => {
  try {
    const setClauses = [];
    const values = [];
    let paramCount = 1;

    if (updates.name !== undefined) {
      setClauses.push(`name = $${paramCount}`);
      values.push(updates.name);
      paramCount++;
    }

    if (updates.price !== undefined) {
      setClauses.push(`price = $${paramCount}`);
      values.push(updates.price);
      paramCount++;
    }

    if (updates.description !== undefined) {
      setClauses.push(`description = $${paramCount}`);
      values.push(updates.description);
      paramCount++;
    }

    if (updates.veg !== undefined) {
      setClauses.push(`veg = $${paramCount}`);
      values.push(updates.veg);
      paramCount++;
    }

    if (setClauses.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(itemId);

    const query = `
      UPDATE menu_items 
      SET ${setClauses.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    console.log('Update menu item query:', query);
    console.log('Values:', values);

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error updating menu item:', error);
    throw error;
  }
};