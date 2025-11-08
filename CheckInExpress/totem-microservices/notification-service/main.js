const express = require('express');
const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'notification-service', port: PORT });
});

// Notification routes
app.get('/api/v1/notifications', (req, res) => {
  res.json({
    status: 'success',
    message: 'Notification service is running',
    data: {
      totalNotifications: 0,
      activeConnections: 0,
      lastNotification: null
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/notifications/send', (req, res) => {
  const { totemId, sessionId, type, message, data } = req.body;
  
  // Simulate notification sending
  const notificationResult = {
    notificationId: `NOTIF_${Date.now()}`,
    totemId: totemId || 'TOTEM_01',
    sessionId: sessionId || 'SESSION_123',
    type: type || 'SESSION_COMPLETED',
    message: message || 'Check-in completed successfully',
    data: data || {
      sessionId: 'SESSION_123',
      guestName: 'João Silva',
      roomNumber: '101',
    },
    status: 'SENT',
    sentAt: new Date().toISOString(),
    deliveryStatus: {
      websocket: 'DELIVERED',
      email: 'PENDING',
      sms: 'PENDING',
    },
    recipients: {
      totem: totemId || 'TOTEM_01',
      user: 'USER_123',
    },
  };

  res.json({
    status: 'success',
    message: 'Notification sent successfully',
    data: notificationResult,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/notifications/:notificationId', (req, res) => {
  const { notificationId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Notification found',
    data: {
      notificationId,
      totemId: 'TOTEM_01',
      sessionId: 'SESSION_123',
      type: 'SESSION_COMPLETED',
      message: 'Check-in completed successfully',
      data: {
        sessionId: 'SESSION_123',
        guestName: 'João Silva',
        roomNumber: '101',
      },
      status: 'SENT',
      sentAt: new Date().toISOString(),
      deliveryStatus: {
        websocket: 'DELIVERED',
        email: 'DELIVERED',
        sms: 'PENDING',
      },
      recipients: {
        totem: 'TOTEM_01',
        user: 'USER_123',
      },
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/notifications/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Session notifications found',
    data: [
      {
        notificationId: `NOTIF_${Date.now()}`,
        totemId: 'TOTEM_01',
        sessionId,
        type: 'SESSION_STARTED',
        message: 'Session started successfully',
        data: {
          sessionId,
          operationType: 'CHECKIN',
        },
        status: 'SENT',
        sentAt: new Date().toISOString(),
        deliveryStatus: {
          websocket: 'DELIVERED',
          email: 'PENDING',
          sms: 'PENDING',
        },
        recipients: {
          totem: 'TOTEM_01',
          user: 'USER_123',
        },
      },
      {
        notificationId: `NOTIF_${Date.now() + 1}`,
        totemId: 'TOTEM_01',
        sessionId,
        type: 'SESSION_COMPLETED',
        message: 'Check-in completed successfully',
        data: {
          sessionId,
          guestName: 'João Silva',
          roomNumber: '101',
        },
        status: 'SENT',
        sentAt: new Date().toISOString(),
        deliveryStatus: {
          websocket: 'DELIVERED',
          email: 'DELIVERED',
          sms: 'PENDING',
        },
        recipients: {
          totem: 'TOTEM_01',
          user: 'USER_123',
        },
      },
    ],
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/notifications/totem/:totemId/connections', (req, res) => {
  const { totemId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Totem connections found',
    data: {
      totemId,
      isConnected: true,
      connectionId: `WS_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      connectedAt: new Date().toISOString(),
      lastPingAt: new Date().toISOString(),
      connectionStatus: 'ACTIVE',
      metadata: {
        userAgent: 'TotemApp/1.0.0',
        ipAddress: '192.168.1.100',
        location: 'Lobby',
      },
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/notifications/stats', (req, res) => {
  res.json({
    status: 'success',
    message: 'Notification statistics',
    data: {
      totalNotifications: 500,
      sentNotifications: 485,
      failedNotifications: 15,
      averageDeliveryTime: 1200,
      activeConnections: 12,
      lastNotificationAt: new Date().toISOString(),
      deliveryChannels: {
        websocket: 450,
        email: 300,
        sms: 200,
      },
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log('Notification Service running on port ' + PORT);
});