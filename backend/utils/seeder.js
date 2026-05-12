const Product = require('../models/product');
const connectDatabase = require('../config/database');
const dotenv = require('dotenv');
const products = require('../data/products');

dotenv.config({ path: 'backend/config/.env' });
connectDatabase();

const seedProducts = async () => {
  try {
    await Product.deleteMany();
    console.log('Products have been deleted.');

    await Product.insertMany(products);
    console.log('Products have been added.');

    process.exit();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedProducts();
