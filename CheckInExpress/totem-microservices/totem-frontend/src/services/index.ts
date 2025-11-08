// Exportação centralizada de todos os serviços
export { default as storageService } from './storage.service';
export { default as configService } from './config.service';
export { default as hotelService } from './hotel.service';
export { 
  validationService, 
  dataService, 
  sessionService,
  checkoutService,
  cardService,
  printService 
} from './api';
export { default as api } from './api';

