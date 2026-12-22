import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CustomerMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
}

export interface CustomerRestaurant {
  id: string;
  name: string;
  cuisineType: string;
  rating: number;
  deliveryTime: string;
  distance: string;
  minOrder: number;
  isVeg: boolean;
  isPromoted: boolean;
  promoLabel: string | null;
  isActive: boolean;
  menuItems: CustomerMenuItem[];
}

interface CustomerRestaurantsState {
  restaurants: CustomerRestaurant[];
}

const seedRestaurants: CustomerRestaurant[] = [
  {
    id: 'rest-001',
    name: 'Spice Garden',
    cuisineType: 'North Indian',
    rating: 4.3,
    deliveryTime: '25–35 min',
    distance: '2.3 km',
    minOrder: 150,
    isVeg: false,
    isPromoted: true,
    promoLabel: null,
    isActive: true,
    menuItems: [
      { id: 'sg-001', name: 'Paneer Tikka Masala', description: 'Creamy tomato-based curry with grilled paneer', price: 180, isAvailable: true },
      { id: 'sg-002', name: 'Dal Makhani', description: 'Slow-cooked black lentils in rich butter sauce', price: 140, isAvailable: true },
      { id: 'sg-003', name: 'Butter Naan (2 pcs)', description: 'Soft leavened bread baked in tandoor', price: 60, isAvailable: true },
      { id: 'sg-004', name: 'Chicken Biryani', description: 'Aromatic basmati rice with tender chicken and saffron', price: 240, isAvailable: true },
      { id: 'sg-005', name: 'Raita', description: 'Cool yogurt with roasted cumin and fresh herbs', price: 60, isAvailable: true },
    ],
  },
  {
    id: 'rest-002',
    name: 'Dosa Palace',
    cuisineType: 'South Indian',
    rating: 4.5,
    deliveryTime: '20–30 min',
    distance: '1.5 km',
    minOrder: 100,
    isVeg: true,
    isPromoted: false,
    promoLabel: null,
    isActive: true,
    menuItems: [
      { id: 'dp-001', name: 'Masala Dosa', description: 'Crispy crepe with spiced potato filling and chutney', price: 120, isAvailable: true },
      { id: 'dp-002', name: 'Idli Sambar (3 pcs)', description: 'Steamed rice cakes with lentil soup and coconut chutney', price: 90, isAvailable: true },
      { id: 'dp-003', name: 'Medu Vada (2 pcs)', description: 'Crispy lentil fritters with coconut chutney', price: 80, isAvailable: true },
      { id: 'dp-004', name: 'Filter Coffee', description: 'Traditional South Indian drip coffee, strong and aromatic', price: 60, isAvailable: true },
      { id: 'dp-005', name: 'Rava Upma', description: 'Semolina porridge with vegetables, curry leaves and mustard', price: 100, isAvailable: true },
      { id: 'dp-006', name: 'Pongal', description: 'Creamy rice and lentil dish with black pepper and ghee', price: 110, isAvailable: true },
    ],
  },
  {
    id: 'rest-003',
    name: 'Burger Barn',
    cuisineType: 'Fast Food',
    rating: 4.1,
    deliveryTime: '15–25 min',
    distance: '0.8 km',
    minOrder: 120,
    isVeg: false,
    isPromoted: false,
    promoLabel: 'Free delivery',
    isActive: true,
    menuItems: [
      { id: 'bb-001', name: 'Classic Chicken Burger', description: 'Juicy chicken patty with lettuce and special sauce', price: 180, isAvailable: true },
      { id: 'bb-002', name: 'Veggie Crunch Burger', description: 'Crispy aloo tikki with cheese and fresh veggies', price: 150, isAvailable: true },
      { id: 'bb-003', name: 'Loaded Fries', description: 'Seasoned fries with cheese sauce and jalapeños', price: 100, isAvailable: true },
      { id: 'bb-004', name: 'Chocolate Shake', description: 'Thick blended shake with Belgian chocolate', price: 120, isAvailable: true },
      { id: 'bb-005', name: 'Combo Meal', description: 'Burger + fries + soft drink of your choice', price: 280, isAvailable: true },
    ],
  },
  {
    id: 'rest-004',
    name: 'Wok & Roll',
    cuisineType: 'Chinese',
    rating: 4.0,
    deliveryTime: '30–40 min',
    distance: '3.1 km',
    minOrder: 200,
    isVeg: false,
    isPromoted: false,
    promoLabel: null,
    isActive: false,
    menuItems: [
      { id: 'wr-001', name: 'Veg Fried Rice', description: 'Wok-tossed basmati rice with seasonal vegetables', price: 160, isAvailable: false },
      { id: 'wr-002', name: 'Chicken Manchurian', description: 'Crispy chicken balls in spicy Manchurian sauce', price: 200, isAvailable: false },
      { id: 'wr-003', name: 'Spring Rolls (4 pcs)', description: 'Crispy rolls filled with vegetables and glass noodles', price: 140, isAvailable: false },
      { id: 'wr-004', name: 'Hakka Noodles', description: 'Hand-pulled noodles with vegetables in soy sauce', price: 160, isAvailable: false },
      { id: 'wr-005', name: 'Chilli Paneer', description: 'Paneer cubes tossed in spicy capsicum sauce', price: 180, isAvailable: false },
    ],
  },
  {
    id: 'rest-005',
    name: 'Saffron Delight',
    cuisineType: 'North Indian',
    rating: 4.6,
    deliveryTime: '35–45 min',
    distance: '4.2 km',
    minOrder: 250,
    isVeg: false,
    isPromoted: true,
    promoLabel: '20% OFF',
    isActive: true,
    menuItems: [
      { id: 'sd-001', name: 'Butter Chicken', description: 'Classic north Indian curry in a velvety tomato sauce', price: 280, isAvailable: true },
      { id: 'sd-002', name: 'Lamb Rogan Josh', description: 'Slow-braised lamb with Kashmiri chillies and spices', price: 320, isAvailable: true },
      { id: 'sd-003', name: 'Garlic Naan', description: 'Naan bread with roasted garlic and cultured butter', price: 50, isAvailable: true },
      { id: 'sd-004', name: 'Laccha Paratha', description: 'Layered whole wheat flatbread, shallow-fried', price: 45, isAvailable: true },
      { id: 'sd-005', name: 'Kheer', description: 'Creamy rice pudding with saffron and pistachios', price: 90, isAvailable: false },
      { id: 'sd-006', name: 'Gulab Jamun (2 pcs)', description: 'Soft milk solids in rose-flavoured syrup', price: 80, isAvailable: true },
    ],
  },
  {
    id: 'rest-006',
    name: 'Shree Misal House',
    cuisineType: 'Maharashtrian',
    rating: 4.6,
    deliveryTime: '22 min',
    distance: '1.1 km',
    minOrder: 100,
    isVeg: true,
    isPromoted: false,
    promoLabel: '20% OFF',
    isActive: true,
    menuItems: [
      { id: 'smh-001', name: 'Pune Misal Pav', description: 'Spicy sprouted moth bean curry topped with farsan, served with pav', price: 120, isAvailable: true },
      { id: 'smh-002', name: 'Kolhapuri Misal', description: 'Extra spicy Kolhapuri style misal with fiery masala', price: 130, isAvailable: true },
      { id: 'smh-003', name: 'Pohe', description: 'Flattened rice with turmeric, mustard, and curry leaves', price: 80, isAvailable: true },
      { id: 'smh-004', name: 'Vada Pav', description: 'Spiced potato fritter in soft pav with chutneys', price: 60, isAvailable: true },
      { id: 'smh-005', name: 'Sabudana Khichdi', description: 'Sago pearls with peanuts, green chilli and coconut', price: 90, isAvailable: true },
    ],
  },
  {
    id: 'rest-007',
    name: 'Spice Route Biryani',
    cuisineType: 'Biryani',
    rating: 4.4,
    deliveryTime: '35 min',
    distance: '3.9 km',
    minOrder: 180,
    isVeg: false,
    isPromoted: false,
    promoLabel: 'Free delivery',
    isActive: true,
    menuItems: [
      { id: 'srb-001', name: 'Hyderabadi Chicken Biryani', description: 'Dum-cooked basmati with tender chicken and saffron', price: 280, isAvailable: true },
      { id: 'srb-002', name: 'Mutton Biryani', description: 'Slow-cooked mutton biryani with caramelised onions', price: 350, isAvailable: true },
      { id: 'srb-003', name: 'Veg Biryani', description: 'Fragrant basmati rice with seasonal vegetables and whole spices', price: 220, isAvailable: true },
      { id: 'srb-004', name: 'Raita', description: 'Cooling yogurt with cumin and pomegranate', price: 60, isAvailable: true },
      { id: 'srb-005', name: 'Shorba', description: 'Thin lentil and spice soup served alongside biryani', price: 80, isAvailable: true },
    ],
  },
  {
    id: 'rest-008',
    name: 'Pizeria Roma',
    cuisineType: 'Pizza',
    rating: 4.2,
    deliveryTime: '30 min',
    distance: '2.7 km',
    minOrder: 200,
    isVeg: false,
    isPromoted: false,
    promoLabel: null,
    isActive: true,
    menuItems: [
      { id: 'pr-001', name: 'Margherita', description: 'Classic tomato, fresh mozzarella, and basil', price: 280, isAvailable: true },
      { id: 'pr-002', name: 'Chicken BBQ', description: 'BBQ sauce base with grilled chicken and red onion', price: 360, isAvailable: true },
      { id: 'pr-003', name: 'Farm Fresh Veggie', description: 'Loaded with capsicum, mushroom, olives, and corn', price: 320, isAvailable: true },
      { id: 'pr-004', name: 'Garlic Bread', description: 'Toasted bread with herb butter and garlic', price: 120, isAvailable: true },
      { id: 'pr-005', name: 'Tiramisu', description: 'Classic Italian coffee dessert with mascarpone', price: 180, isAvailable: true },
    ],
  },
  {
    id: 'rest-009',
    name: 'Green Bowl',
    cuisineType: 'Healthy',
    rating: 4.5,
    deliveryTime: '20 min',
    distance: '1.8 km',
    minOrder: 150,
    isVeg: true,
    isPromoted: false,
    promoLabel: null,
    isActive: true,
    menuItems: [
      { id: 'gb-001', name: 'Buddha Bowl', description: 'Quinoa, roasted veggies, avocado, and tahini dressing', price: 320, isAvailable: true },
      { id: 'gb-002', name: 'Acai Bowl', description: 'Blended acai with banana, topped with granola and berries', price: 280, isAvailable: true },
      { id: 'gb-003', name: 'Green Smoothie', description: 'Spinach, apple, cucumber, ginger blended fresh', price: 160, isAvailable: true },
      { id: 'gb-004', name: 'Overnight Oats', description: 'Rolled oats with chia seeds, almond milk, and mixed fruit', price: 180, isAvailable: true },
      { id: 'gb-005', name: 'Protein Wrap', description: 'Whole wheat wrap with grilled tofu, sprouts, and hummus', price: 240, isAvailable: true },
    ],
  },
];

const initialState: CustomerRestaurantsState = {
  restaurants: seedRestaurants,
};

const customerRestaurantsSlice = createSlice({
  name: 'customerRestaurants',
  initialState,
  reducers: {
    toggleMenuItemAvailability(
      state,
      action: PayloadAction<{ restaurantId: string; itemId: string; isAvailable: boolean }>,
    ) {
      const restaurant = state.restaurants.find((r) => r.id === action.payload.restaurantId);
      if (!restaurant) return;
      const item = restaurant.menuItems.find((m) => m.id === action.payload.itemId);
      if (item) item.isAvailable = action.payload.isAvailable;
    },
  },
});

export const { toggleMenuItemAvailability } = customerRestaurantsSlice.actions;
export default customerRestaurantsSlice.reducer;
