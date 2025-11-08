// API instance
export { default as api } from './api';

// Services
export { authService } from './authService';
export { bookingService } from './bookingService';
export { bookingsService } from './bookingsService';
export { cardPrintingService } from './cardPrintingService';
export { communicationService } from './communicationService';
export { consumptionService } from './consumptionService';
export { dashboardService } from './dashboardService';
export { faceRecognitionService } from './faceRecognitionService';
export { financialApi } from './financialApi';
export { manualCheckinApi } from './manualCheckinApi';
export { menuItemsService } from './menuItemsService';
export { ocrService } from './ocrService';
export { passwordResetApi } from './passwordResetApi';
export { qrCodeService } from './qrCodeService';
export { searchService } from './searchService';
export { usersApi } from './usersApi';
export { usersService } from './usersService';
export { websocketService } from './websocketService';

// Hotel Management Service (alias for usersService)
export { usersService as hotelManagementService } from './usersService';
