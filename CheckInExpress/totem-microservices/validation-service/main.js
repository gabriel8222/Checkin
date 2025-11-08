const express = require('express');
const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'validation-service', port: PORT });
});

// Validation routes
app.get('/api/v1/validations', (req, res) => {
  res.json({
    status: 'success',
    message: 'Validation service is running',
    data: {
      totalValidations: 0,
      activeValidations: 0,
      lastValidation: null
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/validations/qr', (req, res) => {
  const { sessionId, qrData } = req.body;
  
  // Simulate QR validation
  const validationResult = {
    validationId: `VAL_${Date.now()}`,
    sessionId: sessionId || 'SESSION_123',
    type: 'QR_CODE',
    method: 'SCAN',
    status: 'VALIDATED',
    data: {
      qrData: qrData || 'base64...',
      reservationCode: `RES_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    },
    result: {
      isValid: true,
      reservationFound: true,
      guestName: 'João Silva',
      roomNumber: '101',
    },
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  };

  res.json({
    status: 'success',
    message: 'QR code validated successfully',
    data: validationResult,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/validations/manual', (req, res) => {
  const { sessionId, manualCode } = req.body;
  
  // Simulate manual validation
  const validationResult = {
    validationId: `VAL_${Date.now()}`,
    sessionId: sessionId || 'SESSION_123',
    type: 'MANUAL_CODE',
    method: 'MANUAL',
    status: 'VALIDATED',
    data: {
      manualCode: manualCode || 'RES123456',
      reservationCode: `RES_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    },
    result: {
      isValid: true,
      reservationFound: true,
      guestName: 'Maria Santos',
      roomNumber: '205',
    },
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  };

  res.json({
    status: 'success',
    message: 'Manual code validated successfully',
    data: validationResult,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/validations/:validationId', (req, res) => {
  const { validationId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Validation found',
    data: {
      validationId,
      sessionId: 'SESSION_123',
      type: 'QR_CODE',
      method: 'SCAN',
      status: 'VALIDATED',
      data: {
        qrData: 'base64...',
        reservationCode: 'RES_123456',
      },
      result: {
        isValid: true,
        reservationFound: true,
        guestName: 'João Silva',
        roomNumber: '101',
      },
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/validations/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Session validations found',
    data: [
      {
        validationId: `VAL_${Date.now()}`,
        sessionId,
        type: 'QR_CODE',
        method: 'SCAN',
        status: 'VALIDATED',
        data: {
          qrData: 'base64...',
          reservationCode: 'RES_123456',
        },
        result: {
          isValid: true,
          reservationFound: true,
          guestName: 'João Silva',
          roomNumber: '101',
        },
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      },
    ],
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/validations/:validationId/stats', (req, res) => {
  const { validationId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Validation statistics',
    data: {
      validationId,
      totalValidations: 1,
      successfulValidations: 1,
      failedValidations: 0,
      averageProcessingTime: 1500,
      lastValidationAt: new Date().toISOString(),
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log('Validation Service running on port ' + PORT);
});