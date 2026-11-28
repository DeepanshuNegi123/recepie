require('dotenv').config();
const dns = require('dns');

// Fix DNS SRV lookup on cloud providers like Render / Railway
try {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  console.warn('DNS override warning:', e.message);
}

const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const initSockets = require('./sockets/index');

const PORT = process.env.PORT || 5003;

const dbconnection = async () => {
  try {
    const mongoUrl = process.env.MONGO_URL;
    if (!mongoUrl) {
      throw new Error('MONGO_URL environment variable is missing!');
    }
    const conn = await mongoose.connect(mongoUrl);
    console.log(`Connected to database: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

const startServer = async () => {
  await dbconnection();
  const server = http.createServer(app);
  initSockets(server);
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
