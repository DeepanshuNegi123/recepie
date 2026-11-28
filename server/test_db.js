require('dotenv').config();
const mongoose = require('mongoose');

async function test() {
  try {
    console.log('Connecting to Atlas MONGO_URL:', process.env.MONGO_URL);
    await mongoose.connect(process.env.MONGO_URL);
    console.log('CONNECTED successfully to Atlas MongoDB!');
    process.exit(0);
  } catch (err) {
    console.error('Failed to connect to Atlas MongoDB:', err.message);
    process.exit(1);
  }
}

test();
