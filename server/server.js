require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const initSockets = require('./sockets/index');

const PORT = process.env.PORT || 5003;

const dbconnection = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URL);
    console.log(`Connected to database: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

const startServer = async () => {
  await dbconnection(); // connect DB first, then start listening
  const server = http.createServer(app);
  initSockets(server);
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
