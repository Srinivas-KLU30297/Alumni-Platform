const chatHandlers = require('./chatHandlers');
const socketAuth = require('./socketAuth');

module.exports = (io) => {
  // Middleware for socket authentication
  io.use(socketAuth);

  // Setup chat handlers
  chatHandlers(io);

  // Global socket events
  io.on('connection', (socket) => {
    console.log('New socket connection:', socket.id, 'User:', socket.userId);

    // User online status
    socket.on('user_online', () => {
      socket.broadcast.emit('user_status_change', {
        userId: socket.userId,
        status: 'online',
        timestamp: new Date()
      });
    });

    // Join user's personal room for notifications
    socket.on('join_user_room', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined personal room`);
    });

    // Real-time notifications
    socket.on('send_notification', (data) => {
      const { recipientId, notification } = data;
      io.to(`user_${recipientId}`).emit('new_notification', notification);
    });

    // Job posting notification (broadcast to all)
    socket.on('job_posted', (jobData) => {
      socket.broadcast.emit('new_job_alert', jobData);
    });

    // Event created notification (broadcast to all)
    socket.on('event_created', (eventData) => {
      socket.broadcast.emit('new_event_alert', eventData);
    });

    // Connection request
    socket.on('connection_request', (data) => {
      const { recipientId, senderName } = data;
      io.to(`user_${recipientId}`).emit('new_connection_request', {
        from: senderName,
        timestamp: new Date()
      });
    });

    // Post liked notification
    socket.on('post_liked', (data) => {
      const { postAuthorId, likerName } = data;
      io.to(`user_${postAuthorId}`).emit('post_like_notification', {
        from: likerName,
        timestamp: new Date()
      });
    });

    // Comment added notification
    socket.on('comment_added', (data) => {
      const { postAuthorId, commenterName, comment } = data;
      io.to(`user_${postAuthorId}`).emit('new_comment_notification', {
        from: commenterName,
        comment,
        timestamp: new Date()
      });
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      socket.broadcast.emit('user_status_change', {
        userId: socket.userId,
        status: 'offline',
        timestamp: new Date()
      });
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
      socket.emit('error_response', {
        message: 'An error occurred',
        error: error.message
      });
    });
  });

  // Handle server-level errors
  io.on('error', (error) => {
    console.error('Socket.IO server error:', error);
  });
};
