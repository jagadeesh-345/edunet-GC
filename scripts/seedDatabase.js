const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config({ path: './config.env' });

const products = [
  // Fruits
  { name: 'Organic Apples', description: 'Fresh organic apples, 1lb bag', price: 225.00, sale_price: null, image: 'apple.jpg', category: 'fruits', stock: 50 },
  { name: 'Bananas', description: 'Ripe yellow bananas, bunch', price: 112.00, sale_price: null, image: 'banana.webp', category: 'fruits', stock: 75 },
  { name: 'Strawberries', description: 'Sweet and juicy strawberries', price: 300.00, sale_price: null, image: 'strawberries.webp', category: 'fruits', stock: 30 },
  { name: 'Oranges', description: 'Sweet and juicy oranges', price: 112.00, sale_price: null, image: 'Oranges.webp', category: 'fruits', stock: 60 },
  { name: 'Grapes', description: 'Seedless green grapes', price: 225.00, sale_price: null, image: 'Grapes.avif', category: 'fruits', stock: 40 },
  { name: 'Pineapple', description: 'Sweet and tropical pineapple', price: 300.00, sale_price: null, image: 'pineapple.jpg', category: 'fruits', stock: 25 },
  { name: 'Watermelon', description: 'Refreshing and juicy watermelon', price: 450.00, sale_price: 375.00, image: 'Watermelon.webp', category: 'fruits', stock: 15 },
  { name: 'Blueberries', description: 'Fresh blueberries, 6oz pack', price: 337.00, sale_price: null, image: 'blueberries.jpg', category: 'fruits', stock: 20 },
  { name: 'Lemons', description: 'Fresh yellow lemons', price: 75.00, sale_price: null, image: 'Lemons.webp', category: 'fruits', stock: 45 },
  { name: 'Mangoes', description: 'Ripe and sweet mangoes', price: 187.00, sale_price: null, image: 'Mangoes.jpg', category: 'fruits', stock: 35 },

  // Vegetables
  { name: 'Broccoli', description: 'Fresh and nutritious broccoli', price: 150.00, sale_price: null, image: 'Broccoli.webp', category: 'vegetables', stock: 40 },
  { name: 'Carrots', description: 'Fresh carrots, 1 pound bag', price: 97.00, sale_price: null, image: 'carrot.webp', category: 'vegetables', stock: 60 },
  { name: 'Bell Peppers', description: 'Colorful bell peppers', price: 112.00, sale_price: null, image: 'Bell Peppers.jpg', category: 'vegetables', stock: 35 },
  { name: 'Onions', description: 'Yellow onions, 1 pound', price: 75.00, sale_price: 60.00, image: 'Onions.webp', category: 'vegetables', stock: 50 },
  { name: 'Tomatoes', description: 'Vine-ripened tomatoes', price: 150.00, sale_price: null, image: 'Tomatoes.webp', category: 'vegetables', stock: 45 },
  { name: 'Spinach', description: 'Fresh spinach, 10oz bag', price: 187.00, sale_price: null, image: 'Spinach.webp', category: 'vegetables', stock: 30 },
  { name: 'Cucumber', description: 'Fresh green cucumbers', price: 67.00, sale_price: null, image: 'Cucumber.webp', category: 'vegetables', stock: 40 },
  { name: 'Zucchini', description: 'Fresh green zucchini', price: 97.00, sale_price: null, image: 'Zucchini.avif', category: 'vegetables', stock: 25 },
  { name: 'Potatoes', description: 'Russet potatoes, 5lb bag', price: 300.00, sale_price: null, image: 'Potatoes.jpg', category: 'vegetables', stock: 55 },
  { name: 'Sweet Potatoes', description: 'Nutritious sweet potatoes', price: 112.00, sale_price: null, image: 'Sweet Potatoes.webp', category: 'vegetables', stock: 30 },

  // Dairy
  { name: 'Milk', description: 'Whole milk, 1 gallon', price: 225.00, sale_price: null, image: 'Milk.avif', category: 'dairy', stock: 50 },
  { name: 'Cheese', description: 'Cheddar cheese, 16oz block', price: 337.00, sale_price: null, image: 'Cheese.webp', category: 'dairy', stock: 40 },
  { name: 'Yogurt', description: 'Plain Greek yogurt, 32oz tub', price: 262.00, sale_price: 225.00, image: 'Yogurt.jpg', category: 'dairy', stock: 35 },
  { name: 'Butter', description: 'Unsalted butter, 16oz pack', price: 337.00, sale_price: null, image: 'Butter.webp', category: 'dairy', stock: 30 },
  { name: 'Eggs', description: 'Farm fresh eggs, dozen', price: 187.00, sale_price: null, image: 'eggs.jpg', category: 'dairy', stock: 60 },
  { name: 'Ice Cream', description: 'Vanilla ice cream, 1.5 quart', price: 450.00, sale_price: 375.00, image: 'Ice Cream.jpg', category: 'dairy', stock: 25 },
  { name: 'Sour Cream', description: 'Sour cream, 16oz tub', price: 150.00, sale_price: null, image: 'Sour Cream.jpg', category: 'dairy', stock: 20 },
  { name: 'Cream Cheese', description: 'Plain cream cheese, 8oz block', price: 187.00, sale_price: null, image: 'Cream Cheese.jpg', category: 'dairy', stock: 30 },
  { name: 'Cottage Cheese', description: 'Low-fat cottage cheese, 16oz', price: 225.00, sale_price: null, image: 'Cottage Cheese.webp', category: 'dairy', stock: 25 },
  { name: 'Heavy Cream', description: 'Heavy whipping cream, 16oz', price: 262.00, sale_price: null, image: 'Heavy Cream.jpg', category: 'dairy', stock: 20 },

  // Bakery
  { name: 'White Bread', description: 'Soft white bread, loaf', price: 112.00, sale_price: null, image: 'White Bread.jpg', category: 'bakery', stock: 40 },
  { name: 'Whole Wheat Bread', description: 'Nutritious whole wheat bread', price: 150.00, sale_price: null, image: 'Whole Wheat Bread.jpg', category: 'bakery', stock: 35 },
  { name: 'Baguette', description: 'Fresh baked French baguette', price: 187.00, sale_price: null, image: 'Baguette.webp', category: 'bakery', stock: 25 },
  { name: 'Bagels', description: 'Plain bagels, 6 pack', price: 262.00, sale_price: null, image: 'Bagels.jpg', category: 'bakery', stock: 30 },
  { name: 'Croissants', description: 'Buttery croissants, 4 pack', price: 225.00, sale_price: 187.00, image: 'Croissants.webp', category: 'bakery', stock: 20 },
  { name: 'Muffins', description: 'Blueberry muffins, 4 pack', price: 262.00, sale_price: null, image: 'Muffins.jpg', category: 'bakery', stock: 25 },
  { name: 'Cinnamon Rolls', description: 'Freshly baked cinnamon rolls, 6 pack', price: 300.00, sale_price: null, image: 'Cinnamon Rolls.jpg', category: 'bakery', stock: 15 },
  { name: 'Cookies', description: 'Chocolate chip cookies, dozen', price: 225.00, sale_price: null, image: 'Cookies.jpg', category: 'bakery', stock: 30 },
  { name: 'Banana Bread', description: 'Homestyle banana bread, loaf', price: 262.00, sale_price: null, image: 'Banana Bread.jpg', category: 'bakery', stock: 20 },
  { name: 'Pita Bread', description: 'Soft pita bread, 8 pack', price: 150.00, sale_price: null, image: 'Pita Bread.jpg', category: 'bakery', stock: 25 }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jaggu_db');
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert products
    const insertedProducts = await Product.insertMany(products);
    console.log(`Inserted ${insertedProducts.length} products`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase(); 