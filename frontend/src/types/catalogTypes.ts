export interface MenuItem {
  id?: string;
  menu_name: string;
  menu_name_display?: string;
  menu_image: string;
}

export interface FoodItem {
  _id: string;
  id?: string;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
}

export interface CatalogData {
  menu_list: MenuItem[];
  food_list: FoodItem[];
}
