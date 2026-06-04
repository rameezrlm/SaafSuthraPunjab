let io;

module.exports = {
  init: (server) => {
    const { Server } = require('socket.io');
    io = new Server(server, {
      cors: {
        origin: '*', // Allow all origins for development and dashboard flexibility
        methods: ['GET', 'POST'],
      },
    });

    io.on('connection', (socket) => {
      console.log(`Socket Client connected: ${socket.id}`);

      // Allow dashboard clients to subscribe to a specific dustbin's room
      socket.on('subscribe:bin', (binId) => {
        socket.join(binId);
        console.log(`Socket Client ${socket.id} subscribed to bin: ${binId}`);
      });

      socket.on('disconnect', () => {
        console.log(`Socket Client disconnected: ${socket.id}`);
      });
    });

    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error('Socket.io is not initialized!');
    }
    return io;
  },

  // Broadcast dustbin updates globally and to specific rooms
  emitDustbinUpdate: (binId, data) => {
    if (io) {
      io.emit('dustbin:update', { binId, ...data });
      io.to(binId).emit('dustbin:local-update', data);
    }
  },

  // Broadcast new alerts
  emitAlert: (alert) => {
    if (io) {
      io.emit('dustbin:alert', alert);
    }
  },

  // Broadcast new predictions
  emitPrediction: (prediction) => {
    if (io) {
      io.emit('dustbin:prediction', prediction);
    }
  },
};
