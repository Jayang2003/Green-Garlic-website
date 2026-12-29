export const restaurant = {
  phone: '097148 58282', phoneLink: '+919714858282',
  address: 'Sindhu Bhavan Marg, beside Ornet Park 1, PRL Colony, Thaltej, Ahmedabad 380059',
  hours: 'Every day · 6:00 PM – 1:00 AM', instagram: 'https://www.instagram.com/thegreengarlic/',
  swiggy: '', offer: '',
};

export const categories = ['All','Bhaji Pav','Pulav','Masala Dosa','Paper Dosa','Special Bhaji Pav','Special Pulav','Extra','Surti Fancy Dosa','Sada Dosa'];
export const galleryImages = ['restaurant-exterior.png','restaurant-dining-room.png','restaurant-kitchen.png','/dish_images/04-960.webp','/dish_images/14-960.webp','/dish_images/30-960.webp'];

const rows = [
  [1,'Bhaji Pav','Cheese Bhaji Pav',300],
  [2,'Bhaji Pav','Bhaji Pav',280],
  [3,'Bhaji Pav','Swaminarayan Bhaji Pav',280],
  [4,'Bhaji Pav','Jain Bhaji',280],
  [5,'Pulav','Jain Pulav',280],
  [6,'Pulav','Cheese Pulav',290],
  [7,'Pulav','Tawa Pulav',280],
  [8,'Masala Dosa','Masala Dosa',230],
  [9,'Masala Dosa','Onion Masala Dosa',230],
  [10,'Masala Dosa','Rava Masala Dosa',260],
  [11,'Masala Dosa','Mysore Masala Dosa',260],
  [12,'Masala Dosa','Gwalior Masala Dosa',330],
  [13,'Masala Dosa','Schezwan Masala Dosa',260],
  [14,'Paper Dosa','Chocolate Paper Dosa',230],
  [15,'Paper Dosa','Cheese Paper Dosa',260],
  [16,'Paper Dosa','Rava Paper Dosa',200],
  [17,'Paper Dosa','Paper Plain Dosa',180],
  [18,'Paper Dosa','Powder Paper Dosa',200],
  [19,'Special Bhaji Pav','Lasaniya Gotala Bhaji (Green)',329],
  [20,'Special Bhaji Pav','Sp. Tadka Matka Bhaji',329],
  [21,'Special Bhaji Pav','Lasaniya Gotala Bhaji (Red)',329],
  [22,'Special Bhaji Pav','Green Garlic Special Bhaji',329],
  [23,'Special Bhaji Pav','Masala Pav Bhajivala',280],
  [24,'Special Pulav','Sp. G. G. Matka Pulav',330],
  [25,'Special Pulav','Masala Pulav',280],
  [26,'Special Pulav','Cheese Masala Bhaji Pulav',330],
  [27,'Special Pulav','Hyderabadi Pulav With Surti Tadka',330],
  [28,'Extra','Extra Pav',70],
  [29,'Extra','Chaas',80],
  [30,'Surti Fancy Dosa','Tandoori Paneer Dosa',400],
  [31,'Surti Fancy Dosa','Sp. Cheese Frankie Roll',380],
  [32,'Surti Fancy Dosa','SP. G.G. Matka Dosa',400],
  [33,'Surti Fancy Dosa','Cheese Corn Dosa',330],
  [34,'Surti Fancy Dosa','Palak Paneer Dosa',380],
  [35,'Surti Fancy Dosa','Gotala Dosa',380],
  [36,'Surti Fancy Dosa','Cheese Palak Paneer Dosa',390],
  [37,'Surti Fancy Dosa','Sp. Jini Roll',360],
  [38,'Surti Fancy Dosa','Open Cheese Dosa',390],
  [39,'Surti Fancy Dosa','Italian Pizza Dosa',380],
  [40,'Surti Fancy Dosa','Spring Roll Dosa',360],
  [41,'Sada Dosa','Gwalior Sada Dosa',280],
  [42,'Sada Dosa','Schezwan Sada Dosa',200],
  [43,'Sada Dosa','Mysore Sada Dosa',200],
  [44,'Sada Dosa','Sada Dosa',180],
];

const cleanDishPhotos = {
  5: '/images/main-pulav.png',
  6: '/images/main-pulav.png',
  7: '/images/main-pulav.png',
  32: '/images/main-masala-dosa.png',
  41: '/images/main-masala-dosa.png',
};

export const dishes = rows.map(([number,category,name,price]) => ({
  id: String(number).padStart(2,'0'), number, category, name, price,
  image: cleanDishPhotos[number] || `/dish_images/${String(number).padStart(2,'0')}-960.webp`,
  imageSmall: cleanDishPhotos[number] || `/dish_images/${String(number).padStart(2,'0')}-480.webp`,
  availableImage: ![10,12,31,34].includes(number), vegetarian: true,
}));
