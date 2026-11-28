const { WebSocketServer } = require('ws');

function initSockets(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (socket) => {
    console.log('WebSocket client connected');

    socket.on('message', (message) => {
      // Broadcast to other connected clients
      wss.clients.forEach((client) => {
        if (client !== socket && client.readyState === 1) {
          client.send(message.toString());
        }
      });
    });

    socket.on('error', (err) => {
      console.error('Socket error:', err.message);
    });
  });

  return wss;
}

module.exports = initSockets;