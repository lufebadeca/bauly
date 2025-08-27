import { createClient } from "@/utils/supabase/client";

export type AnalyticsAction = 'marketplace' | 'carrito' | 'comprar';

/**
 * Tracks user interactions with marketplace, cart, and buy buttons
 * Updates the corresponding column in estadisticas_usuario table
 */
export async function trackUserAction(userId: string, action: AnalyticsAction): Promise<void> {
  try {
    const supabase = createClient();
    
    // First, check if user exists in estadisticas_usuario
    const { data: existingStats, error: fetchError } = await supabase
      .from('estadisticas_usuario')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching user stats:', fetchError);
      return;
    }

    if (!existingStats) {
      // Create new record with initial values
      const initialStats = {
        user_id: userId,
        marketplace: action === 'marketplace' ? 1 : 0,
        carrito: action === 'carrito' ? 1 : 0,
        comprar: action === 'comprar' ? 1 : 0,
      };

      const { error: insertError } = await supabase
        .from('estadisticas_usuario')
        .insert(initialStats);

      if (insertError) {
        console.error('Error creating user stats:', insertError);
      }
    } else {
      // Update existing record by incrementing the specific column
      const updateData = {
        [action]: (existingStats[action] || 0) + 1
      };

      const { error: updateError } = await supabase
        .from('estadisticas_usuario')
        .update(updateData)
        .eq('user_id', userId);

      if (updateError) {
        console.error('Error updating user stats:', updateError);
      }
    }
  } catch (error) {
    console.error('Error in trackUserAction:', error);
  }
}

/**
 * Tracks marketplace button clicks
 */
export async function trackMarketplaceClick(userId: string): Promise<void> {
  await trackUserAction(userId, 'marketplace');
}

/**
 * Tracks cart button clicks
 */
export async function trackCartClick(userId: string): Promise<void> {
  await trackUserAction(userId, 'carrito');
}

/**
 * Tracks buy button clicks
 */
export async function trackBuyClick(userId: string): Promise<void> {
  await trackUserAction(userId, 'comprar');
}

/**
 * Gets user analytics stats
 */
export async function getUserStats(userId: string) {
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('estadisticas_usuario')
      .select('marketplace, carrito, comprar')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching user stats:', error);
      return null;
    }

    return data || { marketplace: 0, carrito: 0, comprar: 0 };
  } catch (error) {
    console.error('Error in getUserStats:', error);
    return null;
  }
}
