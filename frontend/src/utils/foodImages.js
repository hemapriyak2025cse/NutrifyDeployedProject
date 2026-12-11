const FOOD_IMAGE_MAP = {
  'almonds': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Almonds_-_in_shell%2C_shell_cracked_open%2C_shelled%2C_blanched.jpg/330px-Almonds_-_in_shell%2C_shell_cracked_open%2C_shelled%2C_blanched.jpg',
  'aloo paratha': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Triangle_paratha_%28cropped%29.JPG/330px-Triangle_paratha_%28cropped%29.JPG',
  'apple': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Pink_lady_and_cross_section.jpg/330px-Pink_lady_and_cross_section.jpg',
  'avocado': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Persea_americana_fruit_2.JPG/330px-Persea_americana_fruit_2.JPG',
  'banana': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bananavarieties.jpg/330px-Bananavarieties.jpg',
  'besan chilla': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Chilla_besan.JPG/500px-Chilla_besan.JPG',
  'boiled chickpeas': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Chickpea_BNC.jpg/330px-Chickpea_BNC.jpg',
  'boiled egg': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Soft-boiled-egg.jpg/330px-Soft-boiled-egg.jpg',
  'boiled kidney beans': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Red_Rajma_BNC.jpg/330px-Red_Rajma_BNC.jpg',
  'broccoli': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Broccoli_and_cross_section_edit.jpg/330px-Broccoli_and_cross_section_edit.jpg',
  'carrot': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Vegetable-Carrot-Bundle-wStalks.jpg/330px-Vegetable-Carrot-Bundle-wStalks.jpg',
  'chicken biryani': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/330px-%22Hyderabadi_Dum_Biryani%22.jpg',
  'chicken breast (cooked)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Grilled_Chicken_Breasts_%2828905381261%29.jpg/500px-Grilled_Chicken_Breasts_%2828905381261%29.jpg',
  'chicken curry': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Chicken_tikka_masala.jpg/500px-Chicken_tikka_masala.jpg',
  'chole masala': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Chana_masala.jpg/330px-Chana_masala.jpg',
  'cucumber': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/ARS_cucumber.jpg/330px-ARS_cucumber.jpg',
  'curd rice': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Curd_Rice.jpg/330px-Curd_Rice.jpg',
  'dal tadka': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Dal_tadka_and_naan.jpg/500px-Dal_tadka_and_naan.jpg',
  'dhokla': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Dhokla_on_Gujrart.jpg/330px-Dhokla_on_Gujrart.jpg',
  'fish curry': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Fisheadcurry.JPG/500px-Fisheadcurry.JPG',
  'gulab jamun': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Gulab-jamun-wallpaper-1.jpg/330px-Gulab-jamun-wallpaper-1.jpg',
  'idli': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Idli_Sambar.JPG/330px-Idli_Sambar.JPG',
  'jalebi': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Jalebi-_Kolkata_-_West_Bengal_-_DSC_0011.jpg/500px-Jalebi-_Kolkata_-_West_Bengal_-_DSC_0011.jpg',
  'mango': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Mangos_-_single_and_halved.jpg/500px-Mangos_-_single_and_halved.jpg',
  'masala dosa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Masala_Dosa_2023.jpg/330px-Masala_Dosa_2023.jpg',
  'medu vada': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Medu_Vada.JPG/330px-Medu_Vada.JPG',
  'milk (whole)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Bowl_milk_glass.jpg/500px-Bowl_milk_glass.jpg',
  'mixed vegetable curry': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Mix_veg_with_garlic_kulcha.jpg/500px-Mix_veg_with_garlic_kulcha.jpg',
  'oats (dry)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Rolled_oats_in_bowl_2.jpg/500px-Rolled_oats_in_bowl_2.jpg',
  'orange': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Fresh_oranges.jpg/500px-Fresh_oranges.jpg',
  'pakora': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Onion_pakora_-_a.jpg/330px-Onion_pakora_-_a.jpg',
  'palak paneer': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Palakpaneer_Rayagada_Odisha_0009.jpg/500px-Palakpaneer_Rayagada_Odisha_0009.jpg',
  'paneer': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Panir_Paneer_Indian_cheese_fresh.jpg/330px-Panir_Paneer_Indian_cheese_fresh.jpg',
  'paneer butter masala': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Paneer_butter_masala_2.jpg/500px-Paneer_butter_masala_2.jpg',
  'papaya': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Papaya_-_longitudinal_section.jpg/500px-Papaya_-_longitudinal_section.jpg',
  'pav bhaji': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Bambayya_Pav_bhaji.jpg/330px-Bambayya_Pav_bhaji.jpg',
  'peanuts': 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=500&q=80',
  'pesarattu': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Masala_Dosa_2023.jpg/330px-Masala_Dosa_2023.jpg',
  'plain curd': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80',
  'plain dosa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Masala_Dosa_2023.jpg/330px-Masala_Dosa_2023.jpg',
  'poha': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=500&q=80',
  'potato (boiled)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Patates.jpg/330px-Patates.jpg',
  'rajma curry': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Red_Rajma_BNC.jpg/330px-Red_Rajma_BNC.jpg',
  'rava kesari': 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Kesari_Editorial.jpg',
  'samosa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg/330px-Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg',
  'spinach': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/A_pot_of_cut_spinach_leaves_with_carrots_and_onions.jpg/500px-A_pot_of_cut_spinach_leaves_with_carrots_and_onions.jpg',
  'sweet potato (boiled)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Ipomoea_batatas_006.JPG/500px-Ipomoea_batatas_006.JPG',
  'tandoori chicken': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Chickentandoori.jpg/330px-Chickentandoori.jpg',
  'thepla': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Thepla_main.jpg/500px-Thepla_main.jpg',
  'tofu': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Oil-soaked_tofu_cubes.jpg/500px-Oil-soaked_tofu_cubes.jpg',
  'tomato': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Tomato_je.jpg/330px-Tomato_je.jpg',
  'upma': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Upma_South_India.JPG/500px-Upma_South_India.JPG',
  'vegetable biryani': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/330px-%22Hyderabadi_Dum_Biryani%22.jpg',
  'vegetable khichdi': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Masala_Khichadi.jpg/500px-Masala_Khichadi.jpg',
  'vegetable pulao': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Afghan_Palo.jpg/330px-Afghan_Palo.jpg',
  'watermelon': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Grilled_watermelon.JPG/500px-Grilled_watermelon.JPG',
  'white rice (cooked)': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Ceramic_bowl_full_of_white_rice.jpg/500px-Ceramic_bowl_full_of_white_rice.jpg',
  'whole wheat chapati': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/2_Chapati_warm_and_ready_to_be_eaten.jpg/330px-2_Chapati_warm_and_ready_to_be_eaten.jpg'
}

const CATEGORY_FALLBACK = {
  Fruits: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=500&q=80',
  Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=80',
  Grains: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80',
  Protein: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=500&q=80',
  Dairy: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80',
  Nuts: 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=500&q=80',
  'Indian Dishes': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80'
}

const DEFAULT_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'

export const getFoodImage = (food) => {
  if (!food) return DEFAULT_FOOD_IMG
  const key = String(food.name || '').trim().toLowerCase()
  if (FOOD_IMAGE_MAP[key]) return FOOD_IMAGE_MAP[key]
  if (food.image && String(food.image).startsWith('http')) return food.image
  return CATEGORY_FALLBACK[food.category] || DEFAULT_FOOD_IMG
}

export const getFoodFallbackImage = (food) => {
  if (!food) return DEFAULT_FOOD_IMG
  return CATEGORY_FALLBACK[food.category] || DEFAULT_FOOD_IMG
}
