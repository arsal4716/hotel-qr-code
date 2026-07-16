const { Server } = require('socket.io');

let ioInstance = null;

const initSocket = (httpServer) => {
  const allowedOrigins = [process.env.CLIENT_URL, process.env.ADMIN_URL].filter(Boolean);

  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length ? allowedOrigins : '*',
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join-table', ({ tableNumber } = {}) => {
      if (tableNumber !== undefined && tableNumber !== null) {
        socket.join(`table-${tableNumber}`);
      }
    });

    socket.on('join-admin', () => {
      socket.join('admin');
    });
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.IO has not been initialized. Call initSocket(server) first.');
  }
  return ioInstance;
};

module.exports = { initSocket, getIO };
