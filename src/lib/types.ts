export type Member = { user_id: string; display_name: string };

export type ShoppingItem = {
  id: string;
  name: string;
  quantity: number;
  bought: boolean;
  created_at: string;
};

export type WishlistItem = {
  id: string;
  name: string;
  estimated_price: number | null;
  link: string | null;
  bought: boolean;
  created_at: string;
};

export type Plant = {
  id: string;
  name: string;
  location: string | null;
  frequency_days: number;
  created_at: string;
};

export type Watering = {
  id: string;
  plant_id: string;
  watered_on: string;
  watered_by: string | null;
  created_at: string;
};
