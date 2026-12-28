export type Member = { user_id: string; display_name: string };

export type Category =
  | "greengrocer"
  | "butcher"
  | "dairy"
  | "pantry"
  | "dietetic"
  | "cleaning"
  | "pet"
  | "none";

export type ShoppingItem = {
  id: string;
  name: string;
  quantity: number;
  unit?: string;
  category: Category;
  bought: boolean;
  recipe_id?: string | null;
  detail?: string | null;
  added_by: string | null;
  created_at: string;
};

export type Recipe = {
  id: string;
  name: string;
  link: string | null;
  content: string | null;
  added_by: string | null;
  created_at: string;
};

export type Staple = {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  created_at: string;
};

export type WishlistItem = {
  id: string;
  name: string;
  estimated_price: number | null;
  link: string | null;
  image_url: string | null;
  bought: boolean;
  added_by: string | null;
  created_at: string;
};

export type Plant = {
  id: string;
  name: string;
  responsible_id: string | null;
  care_tips: string | null;
  frequency_days: number;
  image_url: string | null;
  notes: string | null;
  alert: boolean;
  outdoor: boolean;
  icon: string | null;
  created_at: string;
};

export type Watering = {
  id: string;
  plant_id: string;
  watered_on: string;
  watered_by: string | null;
  created_at: string;
};
