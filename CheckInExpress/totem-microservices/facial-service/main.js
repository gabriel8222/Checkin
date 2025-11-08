const express = require('express');
const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'facial-service', port: PORT });
});

// Facial recognition routes
app.get('/api/v1/facial', (req, res) => {
  res.json({
    status: 'success',
    message: 'Facial recognition service is running',
    data: {
      totalValidations: 0,
      activeValidations: 0,
      lastValidation: null
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/facial/validate', (req, res) => {
  const { sessionId, imageData } = req.body;
  
  // Simulate facial validation
  const validationResult = {
    validationId: `FACIAL_${Date.now()}`,
    sessionId: sessionId || 'SESSION_123',
    faceId: `FACE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    confidenceScore: 0.95,
    validated: true,
    validatedAt: new Date().toISOString(),
    data: {
      imageData: imageData || 'base64...',
      templateId: `TEMPLATE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    },
    result: {
      isMatch: true,
      confidence: 0.95,
      guestName: 'João Silva',
      roomNumber: '101',
      similarityScore: 0.95,
    },
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  };

  res.json({
    status: 'success',
    message: 'Facial validation completed successfully',
    data: validationResult,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/facial/process', (req, res) => {
  const { sessionId } = req.body;
  
  // Simulate image processing
  const templateResult = {
    templateId: `TEMPLATE_${Date.now()}`,
    sessionId: sessionId || 'SESSION_123',
    faceId: `FACE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    confidenceScore: 0.92,
    features: {
      landmarks: [
        { x: 100, y: 150 },
        { x: 200, y: 160 },
        { x: 150, y: 200 },
      ],
      encoding: 'base64_encoded_facial_features...',
    },
    metadata: {
      imageSize: '1920x1080',
      faceCount: 1,
      quality: 'high',
      processingTime: 1500,
    },
    createdAt: new Date().toISOString(),
  };

  res.json({
    status: 'success',
    message: 'Image processed successfully',
    data: templateResult,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/facial/templates/:templateId', (req, res) => {
  const { templateId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Template found',
    data: {
      templateId,
      sessionId: 'SESSION_123',
      faceId: 'FACE_123',
      confidenceScore: 0.92,
      features: {
        landmarks: [
          { x: 100, y: 150 },
          { x: 200, y: 160 },
          { x: 150, y: 200 },
        ],
        encoding: 'base64_encoded_facial_features...',
      },
      metadata: {
        imageSize: '1920x1080',
        faceCount: 1,
        quality: 'high',
        processingTime: 1500,
      },
      createdAt: new Date().toISOString(),
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/facial/session/:sessionId/validations', (req, res) => {
  const { sessionId } = req.params;
  
  res.json({
    status: 'success',
    message: 'Session facial validations found',
    data: [
      {
        validationId: `FACIAL_${Date.now()}`,
        sessionId,
        faceId: `FACE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        confidenceScore: 0.95,
        validated: true,
        validatedAt: new Date().toISOString(),
        data: {
          imageData: 'base64...',
          templateId: 'TEMPLATE_123',
        },
        result: {
          isMatch: true,
          confidence: 0.95,
          guestName: 'João Silva',
          roomNumber: '101',
          similarityScore: 0.95,
        },
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      },
    ],
    timestamp: new Date().toISOString()
  });
});

app.get('/api/v1/facial/stats', (req, res) => {
  res.json({
    status: 'success',
    message: 'Facial recognition statistics',
    data: {
      totalValidations: 150,
      successfulValidations: 142,
      failedValidations: 8,
      averageConfidenceScore: 0.89,
      averageProcessingTime: 2500,
      templatesCount: 45,
      lastValidationAt: new Date().toISOString(),
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log('Facial Service running on port ' + PORT);
});