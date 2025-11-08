import { Injectable } from '@nestjs/common';
import { GuestWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: GuestWebSocketGateway) {}

  emitToRoom(room: string, event: string, data: any) {
    this.webSocketGateway.server.to(room).emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  emitToAll(event: string, data: any) {
    this.webSocketGateway.server.emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  emitToClient(clientId: string, event: string, data: any) {
    this.webSocketGateway.server.to(clientId).emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  // Guest events
  emitGuestCreated(guest: any) {
    this.emitToAll('guest-created', guest);
  }

  emitGuestUpdated(guest: any) {
    this.emitToAll('guest-updated', guest);
  }

  emitGuestVerified(guest: any) {
    this.emitToAll('guest-verified', guest);
  }

  emitGuestDeactivated(guest: any) {
    this.emitToAll('guest-deactivated', guest);
  }

  // Profile events
  emitProfileCreated(profile: any) {
    this.emitToAll('profile-created', profile);
  }

  emitProfileUpdated(profile: any) {
    this.emitToAll('profile-updated', profile);
  }

  // Document events
  emitDocumentCreated(document: any) {
    this.emitToAll('document-created', document);
  }

  emitDocumentVerified(document: any) {
    this.emitToAll('document-verified', document);
  }

  // Preference events
  emitPreferenceUpdated(preference: any) {
    this.emitToAll('preference-updated', preference);
  }

  // Address events
  emitAddressCreated(address: any) {
    this.emitToAll('address-created', address);
  }

  emitAddressUpdated(address: any) {
    this.emitToAll('address-updated', address);
  }

  // Emergency contact events
  emitEmergencyContactCreated(contact: any) {
    this.emitToAll('emergency-contact-created', contact);
  }

  emitEmergencyContactUpdated(contact: any) {
    this.emitToAll('emergency-contact-updated', contact);
  }

  // Loyalty program events
  emitLoyaltyProgramCreated(loyalty: any) {
    this.emitToAll('loyalty-program-created', loyalty);
  }

  emitLoyaltyProgramUpdated(loyalty: any) {
    this.emitToAll('loyalty-program-updated', loyalty);
  }

  // Check-in events
  emitCheckInCreated(checkIn: any) {
    this.emitToAll('check-in-created', checkIn);
  }

  emitCheckInCompleted(checkIn: any) {
    this.emitToAll('check-in-completed', checkIn);
  }

  // Check-out events
  emitCheckOutCreated(checkOut: any) {
    this.emitToAll('check-out-created', checkOut);
  }

  emitCheckOutCompleted(checkOut: any) {
    this.emitToAll('check-out-completed', checkOut);
  }

  // Review events
  emitReviewCreated(review: any) {
    this.emitToAll('review-created', review);
  }

  emitReviewUpdated(review: any) {
    this.emitToAll('review-updated', review);
  }

  // Feedback events
  emitFeedbackCreated(feedback: any) {
    this.emitToAll('feedback-created', feedback);
  }

  emitFeedbackUpdated(feedback: any) {
    this.emitToAll('feedback-updated', feedback);
  }

  // Activity events
  emitActivityCreated(activity: any) {
    this.emitToAll('activity-created', activity);
  }

  // Session events
  emitSessionCreated(session: any) {
    this.emitToAll('session-created', session);
  }

  emitSessionExpired(session: any) {
    this.emitToAll('session-expired', session);
  }

  // Verification events
  emitVerificationCreated(verification: any) {
    this.emitToAll('verification-created', verification);
  }

  emitVerificationCompleted(verification: any) {
    this.emitToAll('verification-completed', verification);
  }

  // System events
  emitSystemAlert(alert: any) {
    this.emitToAll('system-alert', alert);
  }

  // Dashboard updates
  emitDashboardUpdate(data: any) {
    this.emitToAll('dashboard-update', data);
  }

  // System notifications
  emitSystemNotification(notification: any) {
    this.emitToAll('system-notification', notification);
  }

  // Real-time guest updates
  emitGuestStatusUpdate(guestId: string, status: string) {
    this.emitToRoom(`guest-${guestId}`, 'guest-status-update', { guestId, status });
  }

  emitGuestProfileUpdate(guestId: string, profile: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-profile-update', { guestId, profile });
  }

  emitGuestPreferenceUpdate(guestId: string, preference: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-preference-update', { guestId, preference });
  }

  emitGuestDocumentUpdate(guestId: string, document: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-document-update', { guestId, document });
  }

  emitGuestAddressUpdate(guestId: string, address: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-address-update', { guestId, address });
  }

  emitGuestEmergencyContactUpdate(guestId: string, contact: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-emergency-contact-update', { guestId, contact });
  }

  emitGuestLoyaltyUpdate(guestId: string, loyalty: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-loyalty-update', { guestId, loyalty });
  }

  emitGuestCheckInUpdate(guestId: string, checkIn: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-checkin-update', { guestId, checkIn });
  }

  emitGuestCheckOutUpdate(guestId: string, checkOut: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-checkout-update', { guestId, checkOut });
  }

  emitGuestReviewUpdate(guestId: string, review: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-review-update', { guestId, review });
  }

  emitGuestFeedbackUpdate(guestId: string, feedback: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-feedback-update', { guestId, feedback });
  }

  emitGuestActivityUpdate(guestId: string, activity: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-activity-update', { guestId, activity });
  }

  emitGuestSessionUpdate(guestId: string, session: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-session-update', { guestId, session });
  }

  emitGuestVerificationUpdate(guestId: string, verification: any) {
    this.emitToRoom(`guest-${guestId}`, 'guest-verification-update', { guestId, verification });
  }

  // Analytics updates
  emitAnalyticsUpdate(analytics: any) {
    this.emitToAll('analytics-update', analytics);
  }

  // Performance metrics
  emitPerformanceMetrics(metrics: any) {
    this.emitToAll('performance-metrics', metrics);
  }

  // Error notifications
  emitErrorNotification(error: any) {
    this.emitToAll('error-notification', error);
  }

  // Success notifications
  emitSuccessNotification(success: any) {
    this.emitToAll('success-notification', success);
  }

  // Warning notifications
  emitWarningNotification(warning: any) {
    this.emitToAll('warning-notification', warning);
  }

  // Info notifications
  emitInfoNotification(info: any) {
    this.emitToAll('info-notification', info);
  }
}
