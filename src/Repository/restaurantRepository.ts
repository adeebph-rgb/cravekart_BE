import pool from '../db.ts';

export const saveRestaurant = async (restaurant: {
  place_id: string;
  name: string;
  rating: number;
  address: string;
  latitude: number;
  longitude: number;
  is_open: boolean | null;
  photo_url: string | null;
}) => {
  try {
    await pool.query(
      `INSERT INTO restaurants (place_id, name, rating, address, latitude, longitude, is_open, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (place_id) DO NOTHING`,
      [
        restaurant.place_id,
        restaurant.name,
        restaurant.rating,
        restaurant.address,
        restaurant.latitude,
        restaurant.longitude,
        restaurant.is_open,
        restaurant.photo_url,
      ]
    );
  } catch (error) {
    console.error('Database error saving restaurant:', error);
    throw error;
  }
};

export const saveMultipleRestaurants = async (restaurants: any[]) => {
  for (const restaurant of restaurants) {
    await saveRestaurant(restaurant);
  }
};

export const getAllRestaurants = async () => {
  const result = await pool.query('SELECT * FROM restaurants');
  return result.rows;
};

export const getRestaurantById = async (id: number) => {
  const result = await pool.query('SELECT * FROM restaurants WHERE id = $1', [id]);
  return result.rows[0] || null;
};

export const searchRestaurants = async (query: string) => {
  const result = await pool.query(
    `SELECT DISTINCT r.* 
    FROM restaurants r
    LEFT JOIN menu_items mi ON r.id = mi.restaurant_id
    WHERE r.name ILIKE $1 
      OR r.address ILIKE $1 
      OR mi.name ILIKE $1
    ORDER BY r.rating DESC
    `,
    [`%${query}%`]
  );
  return result.rows;
};

export const deleteRestaurant = async (id: number) => {
  const result = await pool.query('DELETE FROM restaurants WHERE id = $1', [id]);
  return result.rowCount; 
};

export const updateRestaurant = async (restaurantId: number, updates: {
  name?: string;
  rating?: number;
  address?: string;
  is_open?: boolean;
  photo_url?: string;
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

    if (updates.rating !== undefined) {
      setClauses.push(`rating = $${paramCount}`);
      values.push(updates.rating);
      paramCount++;
    }

    if (updates.address !== undefined) {
      setClauses.push(`address = $${paramCount}`);
      values.push(updates.address);
      paramCount++;
    }

    if (updates.is_open !== undefined) {
      setClauses.push(`is_open = $${paramCount}`);
      values.push(updates.is_open);
      paramCount++;
    }

    if (updates.photo_url !== undefined) {
      setClauses.push(`photo_url = $${paramCount}`);
      values.push(updates.photo_url);
      paramCount++;
    }

    if (setClauses.length === 0) {
      throw new Error('No fields to update');
    }


    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

    
    values.push(restaurantId);

    const query = `
      UPDATE restaurants 
      SET ${setClauses.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    console.log('Update query:', query);
    console.log('Values:', values);

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error updating restaurant:', error);
    throw error;
  }
};