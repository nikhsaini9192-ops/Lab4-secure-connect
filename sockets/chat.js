const { Server } = require('socket.io');
const Message = require('../models/Message');
const appEvents = require('../events/appEvents');
const { extractToken, verifyJwt } = require('../utils/token');

const DEFAULT_ROOM = 'general';

function initChat(httpServer) {
  const io = new Server(httpServer);

  // Only authenticated users may connect (JWT from handshake auth, header or cookie)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || extractToken(socket.handshake.headers);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = verifyJwt(token);
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const { username } = socket.user;
    console.log(`User connected: ${socket.id} (${username})`);

    async function joinRoom(room) {
      socket.join(room);
      socket.data.room = room;
      console.log(`${socket.id} joined room ${room}`);
      socket.to(room).emit('system', `${username} joined #${room}`);

      const history = await Message.find({ room }).sort({ createdAt: -1 }).limit(20);
      socket.emit('history', history.reverse());
    }

    await joinRoom(DEFAULT_ROOM);

    socket.on('joinRoom', async (room) => {
      if (typeof room !== 'string' || !room.trim()) return;
      if (socket.data.room) socket.leave(socket.data.room);
      await joinRoom(room.trim().toLowerCase());
    });

    socket.on('chatMessage', async (text) => {
      if (typeof text !== 'string' || !text.trim()) return;
      const room = socket.data.room;
      const clean = text.trim().slice(0, 500);

      await Message.create({ room, username, text: clean });
      io.to(room).emit('chatMessage', { room, username, text: clean, at: new Date() });
      console.log(`[${room}] ${username}: ${clean}`);
      appEvents.emit('chat:message', { room, username });
    });

    socket.on('typing', () => {
      socket.to(socket.data.room).emit('typing', username);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id} (${username})`);
      if (socket.data.room) socket.to(socket.data.room).emit('system', `${username} left`);
    });
  });

  return io;
}

module.exports = initChat;
