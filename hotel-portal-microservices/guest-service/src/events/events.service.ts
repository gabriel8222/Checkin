import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly kafkaService: KafkaService) {}

  // Guest Events
  async publishGuestCreated(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.created.v1',
      'guest.created.v1',
      {
        guestId: guest.id,
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email,
        phone: guest.phone,
        dateOfBirth: guest.dateOfBirth,
        gender: guest.gender,
        nationality: guest.nationality,
        language: guest.language,
        timezone: guest.timezone,
        isActive: guest.isActive,
        isVerified: guest.isVerified,
        createdAt: guest.createdAt,
      },
      traceId,
    );
  }

  async publishGuestUpdated(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.updated.v1',
      'guest.updated.v1',
      {
        guestId: guest.id,
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email,
        phone: guest.phone,
        dateOfBirth: guest.dateOfBirth,
        gender: guest.gender,
        nationality: guest.nationality,
        language: guest.language,
        timezone: guest.timezone,
        isActive: guest.isActive,
        isVerified: guest.isVerified,
        updatedAt: guest.updatedAt,
      },
      traceId,
    );
  }

  async publishGuestVerified(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.verified.v1',
      'guest.verified.v1',
      {
        guestId: guest.id,
        email: guest.email,
        phone: guest.phone,
        verifiedAt: guest.verifiedAt,
      },
      traceId,
    );
  }

  async publishGuestDeactivated(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.deactivated.v1',
      'guest.deactivated.v1',
      {
        guestId: guest.id,
        email: guest.email,
        phone: guest.phone,
        deactivatedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Profile Events
  async publishProfileCreated(profile: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'profile.created.v1',
      'profile.created.v1',
      {
        profileId: profile.id,
        guestId: profile.guestId,
        bio: profile.bio,
        interests: profile.interests,
        dietaryRestrictions: profile.dietaryRestrictions,
        accessibilityNeeds: profile.accessibilityNeeds,
        specialRequests: profile.specialRequests,
        createdAt: profile.createdAt,
      },
      traceId,
    );
  }

  async publishProfileUpdated(profile: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'profile.updated.v1',
      'profile.updated.v1',
      {
        profileId: profile.id,
        guestId: profile.guestId,
        bio: profile.bio,
        interests: profile.interests,
        dietaryRestrictions: profile.dietaryRestrictions,
        accessibilityNeeds: profile.accessibilityNeeds,
        specialRequests: profile.specialRequests,
        updatedAt: profile.updatedAt,
      },
      traceId,
    );
  }

  // Document Events
  async publishDocumentCreated(document: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'document.created.v1',
      'document.created.v1',
      {
        documentId: document.id,
        guestId: document.guestId,
        type: document.type,
        number: document.number,
        issuingCountry: document.issuingCountry,
        issuingDate: document.issuingDate,
        expiryDate: document.expiryDate,
        isVerified: document.isVerified,
        createdAt: document.createdAt,
      },
      traceId,
    );
  }

  async publishDocumentVerified(document: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'document.verified.v1',
      'document.verified.v1',
      {
        documentId: document.id,
        guestId: document.guestId,
        type: document.type,
        number: document.number,
        verifiedAt: document.verifiedAt,
      },
      traceId,
    );
  }

  // Preference Events
  async publishPreferenceUpdated(preference: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'preference.updated.v1',
      'preference.updated.v1',
      {
        preferenceId: preference.id,
        guestId: preference.guestId,
        category: preference.category,
        key: preference.key,
        value: preference.value,
        isActive: preference.isActive,
        updatedAt: preference.updatedAt,
      },
      traceId,
    );
  }

  // Address Events
  async publishAddressCreated(address: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'address.created.v1',
      'address.created.v1',
      {
        addressId: address.id,
        guestId: address.guestId,
        type: address.type,
        street: address.street,
        city: address.city,
        state: address.state,
        country: address.country,
        postalCode: address.postalCode,
        isDefault: address.isDefault,
        isVerified: address.isVerified,
        createdAt: address.createdAt,
      },
      traceId,
    );
  }

  async publishAddressUpdated(address: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'address.updated.v1',
      'address.updated.v1',
      {
        addressId: address.id,
        guestId: address.guestId,
        type: address.type,
        street: address.street,
        city: address.city,
        state: address.state,
        country: address.country,
        postalCode: address.postalCode,
        isDefault: address.isDefault,
        isVerified: address.isVerified,
        updatedAt: address.updatedAt,
      },
      traceId,
    );
  }

  // Emergency Contact Events
  async publishEmergencyContactCreated(contact: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'emergency_contact.created.v1',
      'emergency_contact.created.v1',
      {
        contactId: contact.id,
        guestId: contact.guestId,
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        email: contact.email,
        isPrimary: contact.isPrimary,
        isVerified: contact.isVerified,
        createdAt: contact.createdAt,
      },
      traceId,
    );
  }

  async publishEmergencyContactUpdated(contact: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'emergency_contact.updated.v1',
      'emergency_contact.updated.v1',
      {
        contactId: contact.id,
        guestId: contact.guestId,
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        email: contact.email,
        isPrimary: contact.isPrimary,
        isVerified: contact.isVerified,
        updatedAt: contact.updatedAt,
      },
      traceId,
    );
  }

  // Loyalty Program Events
  async publishLoyaltyProgramCreated(loyalty: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'loyalty_program.created.v1',
      'loyalty_program.created.v1',
      {
        loyaltyId: loyalty.id,
        guestId: loyalty.guestId,
        programName: loyalty.programName,
        memberId: loyalty.memberId,
        tier: loyalty.tier,
        points: loyalty.points,
        totalSpent: loyalty.totalSpent,
        totalStays: loyalty.totalStays,
        isActive: loyalty.isActive,
        createdAt: loyalty.createdAt,
      },
      traceId,
    );
  }

  async publishLoyaltyProgramUpdated(loyalty: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'loyalty_program.updated.v1',
      'loyalty_program.updated.v1',
      {
        loyaltyId: loyalty.id,
        guestId: loyalty.guestId,
        programName: loyalty.programName,
        memberId: loyalty.memberId,
        tier: loyalty.tier,
        points: loyalty.points,
        totalSpent: loyalty.totalSpent,
        totalStays: loyalty.totalStays,
        isActive: loyalty.isActive,
        updatedAt: loyalty.updatedAt,
      },
      traceId,
    );
  }

  // Check-in Events
  async publishCheckInCreated(checkIn: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'check_in.created.v1',
      'check_in.created.v1',
      {
        checkInId: checkIn.id,
        guestId: checkIn.guestId,
        hotelId: checkIn.hotelId,
        bookingId: checkIn.bookingId,
        roomId: checkIn.roomId,
        checkInTime: checkIn.checkInTime,
        status: checkIn.status,
        createdAt: checkIn.createdAt,
      },
      traceId,
    );
  }

  async publishCheckInCompleted(checkIn: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'check_in.completed.v1',
      'check_in.completed.v1',
      {
        checkInId: checkIn.id,
        guestId: checkIn.guestId,
        hotelId: checkIn.hotelId,
        bookingId: checkIn.bookingId,
        roomId: checkIn.roomId,
        checkInTime: checkIn.checkInTime,
        completedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Check-out Events
  async publishCheckOutCreated(checkOut: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'check_out.created.v1',
      'check_out.created.v1',
      {
        checkOutId: checkOut.id,
        guestId: checkOut.guestId,
        hotelId: checkOut.hotelId,
        bookingId: checkOut.bookingId,
        roomId: checkOut.roomId,
        checkOutTime: checkOut.checkOutTime,
        status: checkOut.status,
        createdAt: checkOut.createdAt,
      },
      traceId,
    );
  }

  async publishCheckOutCompleted(checkOut: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'check_out.completed.v1',
      'check_out.completed.v1',
      {
        checkOutId: checkOut.id,
        guestId: checkOut.guestId,
        hotelId: checkOut.hotelId,
        bookingId: checkOut.bookingId,
        roomId: checkOut.roomId,
        checkOutTime: checkOut.checkOutTime,
        completedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Review Events
  async publishReviewCreated(review: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'review.created.v1',
      'review.created.v1',
      {
        reviewId: review.id,
        guestId: review.guestId,
        hotelId: review.hotelId,
        bookingId: review.bookingId,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        isPublic: review.isPublic,
        isVerified: review.isVerified,
        createdAt: review.createdAt,
      },
      traceId,
    );
  }

  async publishReviewUpdated(review: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'review.updated.v1',
      'review.updated.v1',
      {
        reviewId: review.id,
        guestId: review.guestId,
        hotelId: review.hotelId,
        bookingId: review.bookingId,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        isPublic: review.isPublic,
        isVerified: review.isVerified,
        updatedAt: review.updatedAt,
      },
      traceId,
    );
  }

  // Feedback Events
  async publishFeedbackCreated(feedback: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'feedback.created.v1',
      'feedback.created.v1',
      {
        feedbackId: feedback.id,
        guestId: feedback.guestId,
        hotelId: feedback.hotelId,
        bookingId: feedback.bookingId,
        category: feedback.category,
        subject: feedback.subject,
        message: feedback.message,
        priority: feedback.priority,
        status: feedback.status,
        createdAt: feedback.createdAt,
      },
      traceId,
    );
  }

  async publishFeedbackUpdated(feedback: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'feedback.updated.v1',
      'feedback.updated.v1',
      {
        feedbackId: feedback.id,
        guestId: feedback.guestId,
        hotelId: feedback.hotelId,
        bookingId: feedback.bookingId,
        category: feedback.category,
        subject: feedback.subject,
        message: feedback.message,
        priority: feedback.priority,
        status: feedback.status,
        assignedTo: feedback.assignedTo,
        resolvedAt: feedback.resolvedAt,
        updatedAt: feedback.updatedAt,
      },
      traceId,
    );
  }

  // Activity Events
  async publishActivityCreated(activity: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'activity.created.v1',
      'activity.created.v1',
      {
        activityId: activity.id,
        guestId: activity.guestId,
        activity: activity.activity,
        type: activity.type,
        metadata: activity.metadata,
        performedAt: activity.performedAt,
      },
      traceId,
    );
  }

  // Session Events
  async publishSessionCreated(session: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'session.created.v1',
      'session.created.v1',
      {
        sessionId: session.id,
        guestId: session.guestId,
        sessionToken: session.sessionToken,
        deviceInfo: session.deviceInfo,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        isActive: session.isActive,
        expiresAt: session.expiresAt,
        createdAt: session.createdAt,
      },
      traceId,
    );
  }

  async publishSessionExpired(session: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'session.expired.v1',
      'session.expired.v1',
      {
        sessionId: session.id,
        guestId: session.guestId,
        sessionToken: session.sessionToken,
        expiredAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Verification Events
  async publishVerificationCreated(verification: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'verification.created.v1',
      'verification.created.v1',
      {
        verificationId: verification.id,
        guestId: verification.guestId,
        type: verification.type,
        token: verification.token,
        code: verification.code,
        isVerified: verification.isVerified,
        expiresAt: verification.expiresAt,
        attempts: verification.attempts,
        maxAttempts: verification.maxAttempts,
        createdAt: verification.createdAt,
      },
      traceId,
    );
  }

  async publishVerificationCompleted(verification: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'verification.completed.v1',
      'verification.completed.v1',
      {
        verificationId: verification.id,
        guestId: verification.guestId,
        type: verification.type,
        token: verification.token,
        isVerified: verification.isVerified,
        verifiedAt: verification.verifiedAt,
      },
      traceId,
    );
  }

  // System Events
  async publishSystemAlert(alert: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'system.alert.v1',
      'system.alert.v1',
      {
        alertId: alert.id || uuidv4(),
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        metadata: alert.metadata,
        createdAt: new Date().toISOString(),
      },
      traceId,
    );
  }
}
