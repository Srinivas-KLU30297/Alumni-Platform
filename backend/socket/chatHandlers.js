module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a chat room
    socket.on('join_chat', (data) => {
      const { userId, chatId } = data;
      socket.join(`chat_${chatId}`);
      console.log(`User ${userId} joined chat ${chatId}`);
    });

    // Send message
    socket.on('send_message', (data) => {
      const { chatId, message, senderId } = data;
      
      // Broadcast message to chat room
      io.to(`chat_${chatId}`).emit('new_message', {
        chatId,
        message,
        senderId,
        timestamp: new Date()
      });
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { chatId, userId } = data;
      socket.to(`chat_${chatId}`).emit('user_typing', { userId });
    });

    // Stop typing
    socket.on('stop_typing', (data) => {
      const { chatId, userId } = data;
      socket.to(`chat_${chatId}`).emit('user_stop_typing', { userId });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};
