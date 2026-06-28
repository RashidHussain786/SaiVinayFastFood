import Dexie from 'dexie';

export const db = new Dexie('FoodAppDB');

db.version(1).stores({
  orders: '++id, token, total, status, paymentStatus, createdAt', // Primary key and indexed props
  menuItems: 'id, category, name, price',
  settings: 'id, pin, nextToken, lastTokenDate'
});

const defaultMenu = [
  { id: '1', category: 'Veg Rice / Noodles', name: 'Veg fried rice or Noodles', price: 80 },
  { id: '2', category: 'Veg Rice / Noodles', name: 'Schezwan fried rice or Noodles', price: 90 },
  { id: '3', category: 'Veg Rice / Noodles', name: 'Chilli garlic fried rice/Noodles', price: 90 },
  { id: '4', category: 'Veg Rice / Noodles', name: 'Manchurian fried rice or Noodles', price: 110 },
  { id: '5', category: 'Veg Rice / Noodles', name: 'Hakka/Singapore/Mushroom fried rice', price: 120 },
  { id: '6', category: 'Veg Rice / Noodles', name: 'Paneer/Gobi fried rice', price: 130 },
  { id: '7', category: 'Non-Veg Rice / Noodles', name: 'Egg Fried rice or Noodles', price: 90 },
  { id: '8', category: 'Non-Veg Rice / Noodles', name: 'Schezwan Egg fried rice or Noodles', price: 100 },
  { id: '9', category: 'Non-Veg Rice / Noodles', name: 'Double Egg fried rice or Noodles', price: 110 },
  { id: '10', category: 'Non-Veg Rice / Noodles', name: 'Chicken fried rice or Noodles', price: 110 },
  { id: '11', category: 'Non-Veg Rice / Noodles', name: 'Double egg Chicken fried rice', price: 130 },
  { id: '12', category: 'Non-Veg Rice / Noodles', name: 'Schezwan Chicken fried rice/Noodles', price: 130 },
  { id: '13', category: 'Non-Veg Rice / Noodles', name: 'Chilli garlic Chicken fried rice', price: 130 },
  { id: '14', category: 'Non-Veg Rice / Noodles', name: 'Hakka / Singapore Chicken fried rice', price: 160 },
  { id: '15', category: 'Non-Veg Rice / Noodles', name: "Prawn's Fried rice or Noodles", price: 160 },
  { id: '16', category: 'Veg Starters', name: 'Veg Manchurian/65/Chilli/Schezwan', price: 110 },
  { id: '17', category: 'Veg Starters', name: 'Gobi Manchurian/65/Chilli/Schezwan', price: 130 },
  { id: '18', category: 'Veg Starters', name: 'Mushroom Manchurian/65/Chilli/Schezwan', price: 140 },
  { id: '19', category: 'Veg Starters', name: 'Paneer Manchurian/65/Chilli/Schezwan', price: 160 },
  { id: '20', category: 'Non-Veg Starters', name: 'Chicken Lollipop - 4 Pieces', price: 160 },
  { id: '21', category: 'Non-Veg Starters', name: 'Chicken Manchurian', price: 170 },
  { id: '22', category: 'Non-Veg Starters', name: 'Chicken 65', price: 170 },
  { id: '23', category: 'Non-Veg Starters', name: 'Chilli Chicken', price: 170 },
  { id: '24', category: 'Non-Veg Starters', name: 'Chicken Schezwan / Lemon coriander', price: 190 },
  { id: '25', category: 'Non-Veg Starters', name: 'Chicken Garlic', price: 190 },
  { id: '26', category: 'Non-Veg Starters', name: 'Chicken Majestic', price: 210 },
  { id: '27', category: 'Non-Veg Starters', name: 'Papper Chicken', price: 210 },
  { id: '28', category: 'Non-Veg Starters', name: 'Chicken Drumsticks', price: 210 }
];

db.on('populate', () => {
  db.menuItems.bulkAdd(defaultMenu);
  db.settings.add({ id: 'config', pin: '1234', nextToken: 1, lastTokenDate: new Date().toDateString() });
});

export const getNextToken = async () => {
  const config = await db.settings.get('config');
  const today = new Date().toDateString();
  let token = config.nextToken;

  if (config.lastTokenDate !== today) {
    token = 1;
  }

  await db.settings.put({
    ...config,
    nextToken: token + 1,
    lastTokenDate: today
  });

  return token;
};

// Cleanup old orders
export const cleanupOldOrders = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  await db.orders
    .where('createdAt')
    .below(thirtyDaysAgo.getTime())
    .delete();
};
