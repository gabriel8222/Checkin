import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting guest service seed...');

  // Create sample guests
  const guests = await Promise.all([
    prisma.guest.upsert({
      where: { id: 'guest-1' },
      update: {},
      create: {
        id: 'guest-1',
        firstName: 'João',
        lastName: 'Silva',
        email: 'joao.silva@email.com',
        phone: '+55 11 99999-1111',
        dateOfBirth: new Date('1985-03-15'),
        gender: 'MALE',
        nationality: 'Brasileiro',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        isActive: true,
        isVerified: true,
        verifiedAt: new Date('2025-01-01T10:00:00Z'),
        lastLoginAt: new Date('2025-01-15T14:30:00Z'),
        profileImage: '/uploads/profiles/guest-1.jpg',
        metadata: {
          source: 'website',
          marketingConsent: true,
          preferences: {
            newsletter: true,
            promotions: true,
            sms: true,
          },
        },
      },
    }),
    prisma.guest.upsert({
      where: { id: 'guest-2' },
      update: {},
      create: {
        id: 'guest-2',
        firstName: 'Maria',
        lastName: 'Santos',
        email: 'maria.santos@email.com',
        phone: '+55 11 99999-2222',
        dateOfBirth: new Date('1990-07-22'),
        gender: 'FEMALE',
        nationality: 'Brasileira',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        isActive: true,
        isVerified: true,
        verifiedAt: new Date('2025-01-02T11:00:00Z'),
        lastLoginAt: new Date('2025-01-14T16:45:00Z'),
        profileImage: '/uploads/profiles/guest-2.jpg',
        metadata: {
          source: 'mobile_app',
          marketingConsent: false,
          preferences: {
            newsletter: false,
            promotions: false,
            sms: true,
          },
        },
      },
    }),
    prisma.guest.upsert({
      where: { id: 'guest-3' },
      update: {},
      create: {
        id: 'guest-3',
        firstName: 'Carlos',
        lastName: 'Ferreira',
        email: 'carlos.ferreira@email.com',
        phone: '+55 11 99999-3333',
        dateOfBirth: new Date('1978-12-08'),
        gender: 'MALE',
        nationality: 'Brasileiro',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        isActive: true,
        isVerified: false,
        lastLoginAt: new Date('2025-01-13T09:15:00Z'),
        metadata: {
          source: 'booking_platform',
          marketingConsent: true,
          preferences: {
            newsletter: true,
            promotions: true,
            sms: false,
          },
        },
      },
    }),
    prisma.guest.upsert({
      where: { id: 'guest-4' },
      update: {},
      create: {
        id: 'guest-4',
        firstName: 'Ana',
        lastName: 'Costa',
        email: 'ana.costa@email.com',
        phone: '+55 11 99999-4444',
        dateOfBirth: new Date('1995-05-30'),
        gender: 'FEMALE',
        nationality: 'Brasileira',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        isActive: true,
        isVerified: true,
        verifiedAt: new Date('2025-01-03T14:20:00Z'),
        lastLoginAt: new Date('2025-01-12T20:30:00Z'),
        profileImage: '/uploads/profiles/guest-4.jpg',
        metadata: {
          source: 'website',
          marketingConsent: true,
          preferences: {
            newsletter: true,
            promotions: true,
            sms: true,
          },
        },
      },
    }),
    prisma.guest.upsert({
      where: { id: 'guest-5' },
      update: {},
      create: {
        id: 'guest-5',
        firstName: 'Roberto',
        lastName: 'Oliveira',
        email: 'roberto.oliveira@email.com',
        phone: '+55 11 99999-5555',
        dateOfBirth: new Date('1982-09-12'),
        gender: 'MALE',
        nationality: 'Brasileiro',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        isActive: false,
        isVerified: true,
        verifiedAt: new Date('2025-01-04T08:45:00Z'),
        lastLoginAt: new Date('2025-01-10T12:00:00Z'),
        metadata: {
          source: 'mobile_app',
          marketingConsent: false,
          preferences: {
            newsletter: false,
            promotions: false,
            sms: false,
          },
        },
      },
    }),
  ]);

  console.log('✅ Sample guests created:', guests.map(g => ({ 
    id: g.id, 
    name: `${g.firstName} ${g.lastName}`, 
    email: g.email,
    isActive: g.isActive,
    isVerified: g.isVerified 
  })));

  // Create guest profiles
  const profiles = await Promise.all([
    prisma.guestProfile.upsert({
      where: { guestId: guests[0].id },
      update: {},
      create: {
        guestId: guests[0].id,
        bio: 'Viajante de negócios frequente, gosta de hotéis com boa conectividade e academia.',
        interests: ['business', 'fitness', 'technology', 'gastronomy'],
        dietaryRestrictions: ['vegetarian'],
        accessibilityNeeds: [],
        specialRequests: 'Quarto no andar alto, preferencialmente com vista para o mar.',
        socialMedia: {
          linkedin: 'https://linkedin.com/in/joaosilva',
          instagram: '@joaosilva',
        },
        preferences: {
          roomType: 'suite',
          floor: 'high',
          view: 'ocean',
          amenities: ['wifi', 'gym', 'pool'],
        },
        metadata: {
          travelFrequency: 'monthly',
          averageStayDuration: 3,
          preferredCheckInTime: '14:00',
          preferredCheckOutTime: '12:00',
        },
      },
    }),
    prisma.guestProfile.upsert({
      where: { guestId: guests[1].id },
      update: {},
      create: {
        guestId: guests[1].id,
        bio: 'Viajante de lazer, adora explorar a cultura local e experimentar comidas típicas.',
        interests: ['travel', 'culture', 'food', 'photography', 'art'],
        dietaryRestrictions: [],
        accessibilityNeeds: [],
        specialRequests: 'Quarto silencioso, longe do elevador.',
        socialMedia: {
          instagram: '@mariasantos',
          facebook: 'https://facebook.com/mariasantos',
        },
        preferences: {
          roomType: 'standard',
          floor: 'middle',
          view: 'garden',
          amenities: ['wifi', 'spa', 'restaurant'],
        },
        metadata: {
          travelFrequency: 'quarterly',
          averageStayDuration: 5,
          preferredCheckInTime: '15:00',
          preferredCheckOutTime: '11:00',
        },
      },
    }),
    prisma.guestProfile.upsert({
      where: { guestId: guests[2].id },
      update: {},
      create: {
        guestId: guests[2].id,
        bio: 'Executivo sênior, viaja muito a trabalho e valoriza eficiência e conforto.',
        interests: ['business', 'efficiency', 'comfort', 'networking'],
        dietaryRestrictions: [],
        accessibilityNeeds: [],
        specialRequests: 'Quarto com mesa de trabalho e boa iluminação.',
        socialMedia: {
          linkedin: 'https://linkedin.com/in/carlosferreira',
        },
        preferences: {
          roomType: 'executive',
          floor: 'high',
          view: 'city',
          amenities: ['wifi', 'business_center', 'concierge'],
        },
        metadata: {
          travelFrequency: 'weekly',
          averageStayDuration: 2,
          preferredCheckInTime: '18:00',
          preferredCheckOutTime: '08:00',
        },
      },
    }),
  ]);

  console.log('✅ Guest profiles created:', profiles.map(p => ({ 
    guestId: p.guestId, 
    interests: p.interests,
    dietaryRestrictions: p.dietaryRestrictions,
    specialRequests: p.specialRequests 
  })));

  // Create guest documents
  const documents = await Promise.all([
    prisma.guestDocument.upsert({
      where: {
        guestId_type_number: {
          guestId: guests[0].id,
          type: 'CPF',
          number: '123.456.789-00',
        },
      },
      update: {},
      create: {
        guestId: guests[0].id,
        type: 'CPF',
        number: '123.456.789-00',
        issuingCountry: 'Brasil',
        issuingDate: new Date('2000-01-01'),
        expiryDate: null,
        isVerified: true,
        verifiedAt: new Date('2025-01-01T10:00:00Z'),
        filePath: '/uploads/documents/guest-1-cpf.pdf',
        metadata: {
          verificationMethod: 'manual',
          verifiedBy: 'staff-1',
        },
      },
    }),
    prisma.guestDocument.upsert({
      where: {
        guestId_type_number: {
          guestId: guests[0].id,
          type: 'PASSPORT',
          number: 'BR1234567',
        },
      },
      update: {},
      create: {
        guestId: guests[0].id,
        type: 'PASSPORT',
        number: 'BR1234567',
        issuingCountry: 'Brasil',
        issuingDate: new Date('2020-01-01'),
        expiryDate: new Date('2030-01-01'),
        isVerified: true,
        verifiedAt: new Date('2025-01-01T10:00:00Z'),
        filePath: '/uploads/documents/guest-1-passport.pdf',
        metadata: {
          verificationMethod: 'manual',
          verifiedBy: 'staff-1',
        },
      },
    }),
    prisma.guestDocument.upsert({
      where: {
        guestId_type_number: {
          guestId: guests[1].id,
          type: 'CPF',
          number: '987.654.321-00',
        },
      },
      update: {},
      create: {
        guestId: guests[1].id,
        type: 'CPF',
        number: '987.654.321-00',
        issuingCountry: 'Brasil',
        issuingDate: new Date('2005-01-01'),
        expiryDate: null,
        isVerified: true,
        verifiedAt: new Date('2025-01-02T11:00:00Z'),
        filePath: '/uploads/documents/guest-2-cpf.pdf',
        metadata: {
          verificationMethod: 'manual',
          verifiedBy: 'staff-2',
        },
      },
    }),
  ]);

  console.log('✅ Guest documents created:', documents.map(d => ({ 
    guestId: d.guestId, 
    type: d.type, 
    number: d.number,
    isVerified: d.isVerified 
  })));

  // Create guest preferences
  const preferences = await Promise.all([
    prisma.guestPreference.upsert({
      where: {
        guestId_category_key: {
          guestId: guests[0].id,
          category: 'ROOM',
          key: 'floor',
        },
      },
      update: {},
      create: {
        guestId: guests[0].id,
        category: 'ROOM',
        key: 'floor',
        value: 'high',
        isActive: true,
        metadata: {
          priority: 'high',
          lastUpdated: new Date().toISOString(),
        },
      },
    }),
    prisma.guestPreference.upsert({
      where: {
        guestId_category_key: {
          guestId: guests[0].id,
          category: 'ROOM',
          key: 'view',
        },
      },
      update: {},
      create: {
        guestId: guests[0].id,
        category: 'ROOM',
        key: 'view',
        value: 'ocean',
        isActive: true,
        metadata: {
          priority: 'medium',
          lastUpdated: new Date().toISOString(),
        },
      },
    }),
    prisma.guestPreference.upsert({
      where: {
        guestId_category_key: {
          guestId: guests[0].id,
          category: 'DINING',
          key: 'dietary_restrictions',
        },
      },
      update: {},
      create: {
        guestId: guests[0].id,
        category: 'DINING',
        key: 'dietary_restrictions',
        value: 'vegetarian',
        isActive: true,
        metadata: {
          priority: 'high',
          lastUpdated: new Date().toISOString(),
        },
      },
    }),
    prisma.guestPreference.upsert({
      where: {
        guestId_category_key: {
          guestId: guests[1].id,
          category: 'ROOM',
          key: 'floor',
        },
      },
      update: {},
      create: {
        guestId: guests[1].id,
        category: 'ROOM',
        key: 'floor',
        value: 'middle',
        isActive: true,
        metadata: {
          priority: 'medium',
          lastUpdated: new Date().toISOString(),
        },
      },
    }),
    prisma.guestPreference.upsert({
      where: {
        guestId_category_key: {
          guestId: guests[1].id,
          category: 'ROOM',
          key: 'view',
        },
      },
      update: {},
      create: {
        guestId: guests[1].id,
        category: 'ROOM',
        key: 'view',
        value: 'garden',
        isActive: true,
        metadata: {
          priority: 'medium',
          lastUpdated: new Date().toISOString(),
        },
      },
    }),
  ]);

  console.log('✅ Guest preferences created:', preferences.map(p => ({ 
    guestId: p.guestId, 
    category: p.category, 
    key: p.key, 
    value: p.value 
  })));

  // Create guest addresses
  const addresses = await Promise.all([
    prisma.guestAddress.upsert({
      where: { id: 'address-1' },
      update: {},
      create: {
        id: 'address-1',
        guestId: guests[0].id,
        type: 'HOME',
        street: 'Rua das Flores, 123',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brasil',
        postalCode: '01234-567',
        isDefault: true,
        isVerified: true,
        metadata: {
          neighborhood: 'Centro',
          coordinates: {
            lat: -23.5505,
            lng: -46.6333,
          },
        },
      },
    }),
    prisma.guestAddress.upsert({
      where: { id: 'address-2' },
      update: {},
      create: {
        id: 'address-2',
        guestId: guests[0].id,
        type: 'WORK',
        street: 'Av. Paulista, 1000',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brasil',
        postalCode: '01310-100',
        isDefault: false,
        isVerified: false,
        metadata: {
          neighborhood: 'Bela Vista',
          coordinates: {
            lat: -23.5613,
            lng: -46.6565,
          },
        },
      },
    }),
    prisma.guestAddress.upsert({
      where: { id: 'address-3' },
      update: {},
      create: {
        id: 'address-3',
        guestId: guests[1].id,
        type: 'HOME',
        street: 'Rua da Praia, 456',
        city: 'Rio de Janeiro',
        state: 'RJ',
        country: 'Brasil',
        postalCode: '22000-000',
        isDefault: true,
        isVerified: true,
        metadata: {
          neighborhood: 'Copacabana',
          coordinates: {
            lat: -22.9711,
            lng: -43.1822,
          },
        },
      },
    }),
  ]);

  console.log('✅ Guest addresses created:', addresses.map(a => ({ 
    guestId: a.guestId, 
    type: a.type, 
    city: a.city, 
    state: a.state,
    isDefault: a.isDefault 
  })));

  // Create emergency contacts
  const emergencyContacts = await Promise.all([
    prisma.emergencyContact.upsert({
      where: { id: 'emergency-1' },
      update: {},
      create: {
        id: 'emergency-1',
        guestId: guests[0].id,
        name: 'Silvia Silva',
        relationship: 'Esposa',
        phone: '+55 11 99999-1112',
        email: 'silvia.silva@email.com',
        isPrimary: true,
        isVerified: true,
        metadata: {
          notes: 'Contato principal em caso de emergência',
        },
      },
    }),
    prisma.emergencyContact.upsert({
      where: { id: 'emergency-2' },
      update: {},
      create: {
        id: 'emergency-2',
        guestId: guests[0].id,
        name: 'Pedro Silva',
        relationship: 'Irmão',
        phone: '+55 11 99999-1113',
        email: 'pedro.silva@email.com',
        isPrimary: false,
        isVerified: false,
        metadata: {
          notes: 'Contato secundário',
        },
      },
    }),
    prisma.emergencyContact.upsert({
      where: { id: 'emergency-3' },
      update: {},
      create: {
        id: 'emergency-3',
        guestId: guests[1].id,
        name: 'José Santos',
        relationship: 'Pai',
        phone: '+55 21 99999-2223',
        email: 'jose.santos@email.com',
        isPrimary: true,
        isVerified: true,
        metadata: {
          notes: 'Contato principal em caso de emergência',
        },
      },
    }),
  ]);

  console.log('✅ Emergency contacts created:', emergencyContacts.map(ec => ({ 
    guestId: ec.guestId, 
    name: ec.name, 
    relationship: ec.relationship,
    isPrimary: ec.isPrimary 
  })));

  // Create loyalty programs
  const loyaltyPrograms = await Promise.all([
    prisma.guestLoyaltyProgram.upsert({
      where: { guestId: guests[0].id },
      update: {},
      create: {
        guestId: guests[0].id,
        programName: 'CheckIn Express Gold',
        memberId: 'CEG-001-2025',
        tier: 'GOLD',
        points: 2500,
        totalSpent: 15000.00,
        totalStays: 15,
        lastActivity: new Date('2025-01-15T14:30:00Z'),
        isActive: true,
        metadata: {
          joinDate: new Date('2024-01-01'),
          benefits: ['free_wifi', 'late_checkout', 'room_upgrade'],
          nextTierPoints: 5000,
        },
      },
    }),
    prisma.guestLoyaltyProgram.upsert({
      where: { guestId: guests[1].id },
      update: {},
      create: {
        guestId: guests[1].id,
        programName: 'CheckIn Express Silver',
        memberId: 'CES-002-2025',
        tier: 'SILVER',
        points: 1200,
        totalSpent: 8000.00,
        totalStays: 8,
        lastActivity: new Date('2025-01-14T16:45:00Z'),
        isActive: true,
        metadata: {
          joinDate: new Date('2024-06-01'),
          benefits: ['free_wifi', 'early_checkin'],
          nextTierPoints: 2500,
        },
      },
    }),
    prisma.guestLoyaltyProgram.upsert({
      where: { guestId: guests[2].id },
      update: {},
      create: {
        guestId: guests[2].id,
        programName: 'CheckIn Express Platinum',
        memberId: 'CEP-003-2025',
        tier: 'PLATINUM',
        points: 7500,
        totalSpent: 45000.00,
        totalStays: 45,
        lastActivity: new Date('2025-01-13T09:15:00Z'),
        isActive: true,
        metadata: {
          joinDate: new Date('2023-01-01'),
          benefits: ['free_wifi', 'late_checkout', 'room_upgrade', 'concierge', 'spa_access'],
          nextTierPoints: 10000,
        },
      },
    }),
  ]);

  console.log('✅ Loyalty programs created:', loyaltyPrograms.map(lp => ({ 
    guestId: lp.guestId, 
    programName: lp.programName, 
    tier: lp.tier, 
    points: lp.points,
    totalStays: lp.totalStays 
  })));

  // Create check-ins
  const checkIns = await Promise.all([
    prisma.guestCheckIn.upsert({
      where: { id: 'checkin-1' },
      update: {},
      create: {
        id: 'checkin-1',
        guestId: guests[0].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-1',
        roomId: 'room-101',
        checkInTime: new Date('2025-01-15T14:00:00Z'),
        status: 'ACTIVE',
        notes: 'Check-in realizado com sucesso',
        metadata: {
          method: 'mobile_app',
          staffMember: 'staff-1',
        },
      },
    }),
    prisma.guestCheckIn.upsert({
      where: { id: 'checkin-2' },
      update: {},
      create: {
        id: 'checkin-2',
        guestId: guests[1].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-2',
        roomId: 'room-205',
        checkInTime: new Date('2025-01-14T15:30:00Z'),
        checkOutTime: new Date('2025-01-16T11:00:00Z'),
        status: 'COMPLETED',
        notes: 'Check-in e check-out realizados com sucesso',
        metadata: {
          method: 'front_desk',
          staffMember: 'staff-2',
        },
      },
    }),
  ]);

  console.log('✅ Check-ins created:', checkIns.map(ci => ({ 
    guestId: ci.guestId, 
    hotelId: ci.hotelId, 
    roomId: ci.roomId, 
    status: ci.status 
  })));

  // Create check-outs
  const checkOuts = await Promise.all([
    prisma.guestCheckOut.upsert({
      where: { id: 'checkout-1' },
      update: {},
      create: {
        id: 'checkout-1',
        guestId: guests[1].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-2',
        roomId: 'room-205',
        checkOutTime: new Date('2025-01-16T11:00:00Z'),
        status: 'COMPLETED',
        notes: 'Check-out realizado com sucesso',
        metadata: {
          method: 'mobile_app',
          staffMember: 'staff-2',
        },
      },
    }),
  ]);

  console.log('✅ Check-outs created:', checkOuts.map(co => ({ 
    guestId: co.guestId, 
    hotelId: co.hotelId, 
    roomId: co.roomId, 
    status: co.status 
  })));

  // Create reviews
  const reviews = await Promise.all([
    prisma.guestReview.upsert({
      where: { id: 'review-1' },
      update: {},
      create: {
        id: 'review-1',
        guestId: guests[1].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-2',
        rating: 5,
        title: 'Excelente estadia!',
        comment: 'Hotel muito bom, quarto confortável, equipe atenciosa. Recomendo!',
        isPublic: true,
        isVerified: true,
        helpfulVotes: 12,
        metadata: {
          categories: {
            cleanliness: 5,
            service: 5,
            location: 4,
            value: 5,
          },
        },
      },
    }),
    prisma.guestReview.upsert({
      where: { id: 'review-2' },
      update: {},
      create: {
        id: 'review-2',
        guestId: guests[2].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-3',
        rating: 4,
        title: 'Boa experiência',
        comment: 'Hotel bom, mas poderia melhorar o Wi-Fi e o café da manhã.',
        isPublic: true,
        isVerified: true,
        helpfulVotes: 8,
        metadata: {
          categories: {
            cleanliness: 4,
            service: 4,
            location: 5,
            value: 3,
          },
        },
      },
    }),
  ]);

  console.log('✅ Reviews created:', reviews.map(r => ({ 
    guestId: r.guestId, 
    hotelId: r.hotelId, 
    rating: r.rating, 
    title: r.title,
    isVerified: r.isVerified 
  })));

  // Create feedback
  const feedback = await Promise.all([
    prisma.guestFeedback.upsert({
      where: { id: 'feedback-1' },
      update: {},
      create: {
        id: 'feedback-1',
        guestId: guests[0].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-1',
        category: 'SERVICE',
        subject: 'Problema com ar condicionado',
        message: 'O ar condicionado do quarto 101 não está funcionando corretamente. Está muito quente e não consegue resfriar o ambiente.',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        assignedTo: 'staff-1',
        metadata: {
          roomNumber: '101',
          issueType: 'air_conditioning',
          urgency: 'high',
        },
      },
    }),
    prisma.guestFeedback.upsert({
      where: { id: 'feedback-2' },
      update: {},
      create: {
        id: 'feedback-2',
        guestId: guests[1].id,
        hotelId: 'hotel-1',
        bookingId: 'booking-2',
        category: 'FACILITIES',
        subject: 'Sugestão de melhoria',
        message: 'Sugestão: seria ótimo ter um micro-ondas no quarto para aquecer comidas.',
        priority: 'LOW',
        status: 'OPEN',
        metadata: {
          roomNumber: '205',
          suggestionType: 'amenity',
        },
      },
    }),
  ]);

  console.log('✅ Feedback created:', feedback.map(f => ({ 
    guestId: f.guestId, 
    hotelId: f.hotelId, 
    category: f.category, 
    priority: f.priority,
    status: f.status 
  })));

  // Create guest activities
  const activities = await Promise.all([
    prisma.guestActivity.upsert({
      where: { id: 'activity-1' },
      update: {},
      create: {
        id: 'activity-1',
        guestId: guests[0].id,
        activity: 'Guest logged in via mobile app',
        type: 'LOGIN',
        metadata: {
          device: 'iPhone 14',
          os: 'iOS 17.0',
          appVersion: '1.2.3',
        },
        performedAt: new Date('2025-01-15T14:30:00Z'),
      },
    }),
    prisma.guestActivity.upsert({
      where: { id: 'activity-2' },
      update: {},
      create: {
        id: 'activity-2',
        guestId: guests[0].id,
        activity: 'Profile updated - added dietary restrictions',
        type: 'PROFILE_UPDATE',
        metadata: {
          field: 'dietary_restrictions',
          oldValue: null,
          newValue: 'vegetarian',
        },
        performedAt: new Date('2025-01-15T14:35:00Z'),
      },
    }),
    prisma.guestActivity.upsert({
      where: { id: 'activity-3' },
      update: {},
      create: {
        id: 'activity-3',
        guestId: guests[1].id,
        activity: 'Review submitted for hotel-1',
        type: 'REVIEW_SUBMITTED',
        metadata: {
          hotelId: 'hotel-1',
          bookingId: 'booking-2',
          rating: 5,
          reviewId: 'review-1',
        },
        performedAt: new Date('2025-01-16T12:00:00Z'),
      },
    }),
  ]);

  console.log('✅ Guest activities created:', activities.map(a => ({ 
    guestId: a.guestId, 
    activity: a.activity, 
    type: a.type,
    performedAt: a.performedAt 
  })));

  // Create guest sessions
  const sessions = await Promise.all([
    prisma.guestSession.upsert({
      where: { id: 'session-1' },
      update: {},
      create: {
        id: 'session-1',
        guestId: guests[0].id,
        sessionToken: 'sess_1234567890abcdef',
        deviceInfo: {
          device: 'iPhone 14',
          os: 'iOS 17.0',
          browser: 'Safari',
          appVersion: '1.2.3',
        },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
        isActive: true,
        expiresAt: new Date('2025-01-16T14:30:00Z'),
        lastActivity: new Date('2025-01-15T14:30:00Z'),
      },
    }),
    prisma.guestSession.upsert({
      where: { id: 'session-2' },
      update: {},
      create: {
        id: 'session-2',
        guestId: guests[1].id,
        sessionToken: 'sess_abcdef1234567890',
        deviceInfo: {
          device: 'Samsung Galaxy S23',
          os: 'Android 13',
          browser: 'Chrome',
          appVersion: '1.2.3',
        },
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36',
        isActive: true,
        expiresAt: new Date('2025-01-16T16:45:00Z'),
        lastActivity: new Date('2025-01-14T16:45:00Z'),
      },
    }),
  ]);

  console.log('✅ Guest sessions created:', sessions.map(s => ({ 
    guestId: s.guestId, 
    sessionToken: s.sessionToken.substring(0, 20) + '...', 
    isActive: s.isActive,
    expiresAt: s.expiresAt 
  })));

  // Create guest verifications
  const verifications = await Promise.all([
    prisma.guestVerification.upsert({
      where: { id: 'verification-1' },
      update: {},
      create: {
        id: 'verification-1',
        guestId: guests[0].id,
        type: 'EMAIL',
        token: 'verify_1234567890abcdef',
        code: '123456',
        isVerified: true,
        verifiedAt: new Date('2025-01-01T10:00:00Z'),
        expiresAt: new Date('2025-01-01T11:00:00Z'),
        attempts: 1,
        maxAttempts: 3,
        metadata: {
          email: 'joao.silva@email.com',
          verificationMethod: 'email_code',
        },
      },
    }),
    prisma.guestVerification.upsert({
      where: { id: 'verification-2' },
      update: {},
      create: {
        id: 'verification-2',
        guestId: guests[0].id,
        type: 'PHONE',
        token: 'verify_abcdef1234567890',
        code: '654321',
        isVerified: true,
        verifiedAt: new Date('2025-01-01T10:05:00Z'),
        expiresAt: new Date('2025-01-01T11:05:00Z'),
        attempts: 1,
        maxAttempts: 3,
        metadata: {
          phone: '+55 11 99999-1111',
          verificationMethod: 'sms_code',
        },
      },
    }),
    prisma.guestVerification.upsert({
      where: { id: 'verification-3' },
      update: {},
      create: {
        id: 'verification-3',
        guestId: guests[2].id,
        type: 'EMAIL',
        token: 'verify_9876543210fedcba',
        code: '789012',
        isVerified: false,
        verifiedAt: null,
        expiresAt: new Date('2025-01-16T10:00:00Z'),
        attempts: 2,
        maxAttempts: 3,
        metadata: {
          email: 'carlos.ferreira@email.com',
          verificationMethod: 'email_code',
        },
      },
    }),
  ]);

  console.log('✅ Guest verifications created:', verifications.map(v => ({ 
    guestId: v.guestId, 
    type: v.type, 
    isVerified: v.isVerified,
    attempts: v.attempts 
  })));

  console.log('🎉 Guest service seed completed successfully!');
  console.log('\n📋 Sample data created:');
  console.log(`Guests: ${guests.length} guests`);
  console.log(`Profiles: ${profiles.length} profiles`);
  console.log(`Documents: ${documents.length} documents`);
  console.log(`Preferences: ${preferences.length} preferences`);
  console.log(`Addresses: ${addresses.length} addresses`);
  console.log(`Emergency Contacts: ${emergencyContacts.length} emergency contacts`);
  console.log(`Loyalty Programs: ${loyaltyPrograms.length} loyalty programs`);
  console.log(`Check-ins: ${checkIns.length} check-ins`);
  console.log(`Check-outs: ${checkOuts.length} check-outs`);
  console.log(`Reviews: ${reviews.length} reviews`);
  console.log(`Feedback: ${feedback.length} feedback entries`);
  console.log(`Activities: ${activities.length} activities`);
  console.log(`Sessions: ${sessions.length} sessions`);
  console.log(`Verifications: ${verifications.length} verifications`);
  console.log('\n🔧 Sample data includes:');
  console.log('- Guests with complete profiles and contact information');
  console.log('- Guest profiles with interests, dietary restrictions, and preferences');
  console.log('- Guest documents (CPF, Passport) with verification status');
  console.log('- Guest preferences for room, dining, and general categories');
  console.log('- Guest addresses (home, work) with verification status');
  console.log('- Emergency contacts with relationship and contact information');
  console.log('- Loyalty programs with different tiers and points');
  console.log('- Check-ins and check-outs with status and metadata');
  console.log('- Guest reviews with ratings and verification status');
  console.log('- Guest feedback with categories and priority levels');
  console.log('- Guest activities tracking login, profile updates, and reviews');
  console.log('- Guest sessions with device information and expiration');
  console.log('- Guest verifications for email and phone with codes');
  console.log('\n📱 Guest features:');
  console.log('- Complete guest profile management');
  console.log('- Document verification and management');
  console.log('- Preference management by category');
  console.log('- Address management with verification');
  console.log('- Emergency contact management');
  console.log('- Loyalty program with tiers and points');
  console.log('- Check-in/check-out tracking');
  console.log('- Review and feedback system');
  console.log('- Activity tracking and audit trail');
  console.log('- Session management with device tracking');
  console.log('- Multi-factor verification system');
  console.log('- Real-time WebSocket updates');
  console.log('- Event streaming via Kafka');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
