require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const connectDB = require('../config/db');
const { generateTableQRCode } = require('../services/qrcode.service');

const User = require('../models/User');
const Table = require('../models/Table');
const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');
const Offer = require('../models/Offer');
const Slider = require('../models/Slider');
const Settings = require('../models/Settings');
const Order = require('../models/Order');

const CATEGORIES = [
  { name: 'Pizza', slug: 'pizza' },
  { name: 'Burgers', slug: 'burgers' },
  { name: 'BBQ', slug: 'bbq' },
  { name: 'Fast Food', slug: 'fast-food' },
  { name: 'Chinese', slug: 'chinese' },
  { name: 'Drinks', slug: 'drinks' },
  { name: 'Desserts', slug: 'desserts' },
];

const MENU_ITEMS_BY_CATEGORY = {
  pizza: [
    { name: 'Margherita Pizza', description: 'Classic tomato, mozzarella & basil', price: 12.99 },
    { name: 'Pepperoni Pizza', description: 'Loaded with spicy pepperoni', price: 14.99 },
    { name: 'BBQ Chicken Pizza', description: 'BBQ sauce, chicken & red onions', price: 15.99 },
  ],
  burgers: [
    { name: 'Classic Cheeseburger', description: 'Beef patty, cheddar & house sauce', price: 9.99 },
    { name: 'Double Bacon Burger', description: 'Double patty with crispy bacon', price: 12.49 },
    { name: 'Mushroom Swiss Burger', description: 'Sauteed mushrooms & swiss cheese', price: 11.49 },
  ],
  bbq: [
    { name: 'BBQ Ribs', description: 'Slow-cooked, fall-off-the-bone ribs', price: 18.99 },
    { name: 'Grilled Chicken Platter', description: 'Smoky grilled chicken with sides', price: 15.49 },
    { name: 'BBQ Pulled Pork Sandwich', description: 'Slow-smoked pulled pork', price: 11.99 },
  ],
  'fast-food': [
    { name: 'Crispy Chicken Wrap', description: 'Crispy chicken with fresh veggies', price: 8.49 },
    { name: 'Loaded Fries', description: 'Fries topped with cheese & bacon bits', price: 6.99 },
    { name: 'Chicken Nuggets', description: '10 pieces with dipping sauce', price: 7.49 },
  ],
  chinese: [
    { name: 'Kung Pao Chicken', description: 'Spicy stir-fry with peanuts', price: 13.49 },
    { name: 'Vegetable Fried Rice', description: 'Wok-fried rice with fresh vegetables', price: 9.99 },
    { name: 'Sweet & Sour Chicken', description: 'Crispy chicken in tangy sauce', price: 12.99 },
  ],
  drinks: [
    { name: 'Fresh Orange Juice', description: 'Freshly squeezed orange juice', price: 4.99 },
    { name: 'Iced Latte', description: 'Chilled espresso with milk', price: 5.49 },
    { name: 'Mint Mojito Mocktail', description: 'Refreshing mint & lime mocktail', price: 5.99 },
  ],
  desserts: [
    { name: 'Chocolate Lava Cake', description: 'Warm cake with molten chocolate center', price: 7.99 },
    { name: 'New York Cheesecake', description: 'Creamy classic cheesecake', price: 6.99 },
    { name: 'Tiramisu', description: 'Coffee-soaked layers with mascarpone', price: 7.49 },
  ],
};

const seed = async () => {
  await connectDB();
  console.log('Connected to MongoDB for seeding');

  await Promise.all([
    User.deleteMany({}),
    Table.deleteMany({}),
    Category.deleteMany({}),
    MenuItem.deleteMany({}),
    Offer.deleteMany({}),
    Slider.deleteMany({}),
    Settings.deleteMany({}),
    Order.deleteMany({}),
  ]);
  console.log('Cleared existing collections');

  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  await User.create({
    name: 'Hotel Admin',
    email: 'admin@hotel.com',
    password: hashedPassword,
    role: 'admin',
  });
  console.log('Created default admin user (admin@hotel.com / Admin@123)');

  const tables = [];
  for (let tableNumber = 1; tableNumber <= 5; tableNumber += 1) {
    const qrCodeDataUrl = await generateTableQRCode(tableNumber);
    tables.push({ tableNumber, capacity: tableNumber % 2 === 0 ? 4 : 2, qrCodeDataUrl });
  }
  await Table.insertMany(tables);
  console.log('Created 5 tables with QR codes');

  const createdCategories = await Category.insertMany(
    CATEGORIES.map((cat, index) => ({
      name: cat.name,
      slug: cat.slug,
      image: `https://picsum.photos/seed/${cat.slug}/600/400`,
      order: index,
      isActive: true,
    }))
  );
  console.log(`Created ${createdCategories.length} categories`);

  const menuItemsToInsert = [];
  createdCategories.forEach((category) => {
    const items = MENU_ITEMS_BY_CATEGORY[category.slug] || [];
    items.forEach((item, index) => {
      menuItemsToInsert.push({
        ...item,
        category: category._id,
        image: `https://picsum.photos/seed/${category.slug}-${index}/600/400`,
        rating: 4 + Math.random(),
        isAvailable: true,
        isVeg: false,
      });
    });
  });
  const createdMenuItems = await MenuItem.insertMany(menuItemsToInsert);
  console.log(`Created ${createdMenuItems.length} menu items`);

  await Settings.create({
    restaurantName: 'Hotel Luxe',
    logoUrl: 'https://picsum.photos/seed/luxe-logo/200/200',
    address: '123 Ocean Drive, Miami, FL',
    phone: '+1 (555) 123-4567',
    primaryColor: '#D4AF37',
    taxPercent: 8,
    currency: 'USD',
  });
  console.log('Created settings singleton');

  await Slider.insertMany([
    {
      image: 'https://picsum.photos/seed/slider-1/1200/500',
      title: 'Welcome to Hotel Luxe',
      subtitle: 'An unforgettable dining experience',
      order: 0,
      isActive: true,
    },
    {
      image: 'https://picsum.photos/seed/slider-2/1200/500',
      title: 'Fresh & Delicious',
      subtitle: 'Crafted with the finest ingredients',
      order: 1,
      isActive: true,
    },
    {
      image: 'https://picsum.photos/seed/slider-3/1200/500',
      title: 'Order From Your Table',
      subtitle: 'Scan, order and relax',
      order: 2,
      isActive: true,
    },
  ]);
  console.log('Created 3 sliders');

  await Offer.insertMany([
    {
      title: 'Weekend Special',
      description: 'Get 20% off on all pizzas this weekend',
      image: 'https://picsum.photos/seed/offer-1/600/400',
      discountPercent: 20,
      isActive: true,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    },
    {
      title: 'Happy Hour Drinks',
      description: '15% off on all beverages from 4-6 PM',
      image: 'https://picsum.photos/seed/offer-2/600/400',
      discountPercent: 15,
      isActive: true,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    },
  ]);
  console.log('Created 2 offers');

  console.log('Seeding complete!');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
