import { PreferenceCategory } from '@prisma/client';

export class GuestPreferenceEntity {
  id: string;
  guestId: string;
  category: PreferenceCategory;
  key: string;
  value: string;
  isActive: boolean;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  guest?: any;

  constructor(partial: Partial<GuestPreferenceEntity>) {
    Object.assign(this, partial);
  }

  get isRoomPreference(): boolean {
    return this.category === PreferenceCategory.ROOM;
  }

  get isDiningPreference(): boolean {
    return this.category === PreferenceCategory.DINING;
  }

  get isActivityPreference(): boolean {
    return this.category === PreferenceCategory.ACTIVITIES;
  }

  get isCommunicationPreference(): boolean {
    return this.category === PreferenceCategory.COMMUNICATION;
  }

  get isPrivacyPreference(): boolean {
    return this.category === PreferenceCategory.PRIVACY;
  }

  get isAccessibilityPreference(): boolean {
    return this.category === PreferenceCategory.ACCESSIBILITY;
  }

  get isGeneralPreference(): boolean {
    return this.category === PreferenceCategory.GENERAL;
  }

  get displayValue(): string {
    // Convert boolean strings to readable format
    if (this.value === 'true') return 'Yes';
    if (this.value === 'false') return 'No';
    return this.value;
  }

  get categoryDisplayName(): string {
    const categoryNames = {
      [PreferenceCategory.ROOM]: 'Room Preferences',
      [PreferenceCategory.DINING]: 'Dining Preferences',
      [PreferenceCategory.ACTIVITIES]: 'Activity Preferences',
      [PreferenceCategory.COMMUNICATION]: 'Communication Preferences',
      [PreferenceCategory.PRIVACY]: 'Privacy Preferences',
      [PreferenceCategory.ACCESSIBILITY]: 'Accessibility Preferences',
      [PreferenceCategory.GENERAL]: 'General Preferences',
    };
    return categoryNames[this.category] || this.category;
  }
}



