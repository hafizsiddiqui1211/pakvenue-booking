import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  MapPin,
  Users,
  Star,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  Download,
  CheckCircle2,
  Building2,
  Sparkles,
  SlidersHorizontal,
  X,
  TrendingUp,
  FileSpreadsheet,
  RotateCcw,
  ShieldCheck,
  Compass,
  AlertTriangle,
  Image as ImageIcon,
  ArrowUpRight,
  Layers,
  Tag,
  Clock,
  Receipt,
  CalendarRange,
  Percent,
  Flower2,
  Shield,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Music,
  Camera,
  Ban,
  RefreshCw,
  CalendarCheck2,
  AlertOctagon
} from 'lucide-react';

// ============================================================================
// DATE HELPERS (DYNAMIC RELATIVE DATES FOR REALISTIC DEMO BOOKINGS)
// ============================================================================

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysToDateStr = (dateStr, daysToAdd) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  return dt.toISOString().split('T')[0];
};

const getDatesInRange = (startDate, endDate) => {
  if (!startDate || !endDate || endDate < startDate) return [];
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  const days = Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;
  if (days < 1 || days > 60) return [];
  const list = [];
  for (let i = 0; i < days; i++) {
    list.push(new Date(startUtc + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  }
  return list;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

const formatPKR = (amount) => `PKR ${Math.round(Number(amount || 0)).toLocaleString('en-PK')}`;

// ============================================================================
// CONSTANTS, ADD-ONS & SEED DATA
// ============================================================================

const CATEGORIES = [
  'All',
  'Wedding & Banquet',
  'Farmhouses & Lawns',
  'Corporate & Conference',
  'Rooftop Lounges',
  'Heritage & Gardens'
];

const CITIES = ['All Cities', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Multan', 'Peshawar'];

const ALL_AMENITIES = [
  'Valet Parking',
  'Central AC',
  'Bridal Suite',
  'In-house Catering',
  'Stage & Lighting',
  'Backup Generator',
  'High-Speed WiFi',
  'Swimming Pool',
  'Sea View',
  'Mountain View',
  'Sound System',
  'Security Staff',
  'Outdoor Lawn',
  'VIP Lounge'
];

const OPTIONAL_ADDONS = [
  {
    id: 'valet',
    name: 'Valet & Protocol Security',
    pricePkr: 25000,
    perDay: true,
    icon: Shield,
    description: 'Uniformed valet attendants & VIP security'
  },
  {
    id: 'catering',
    name: 'Premium Royal Catering',
    pricePkr: 140000,
    perDay: true,
    icon: Utensils,
    description: 'Live BBQ, Continental & Mughlai banquet'
  },
  {
    id: 'decor',
    name: 'Stage & Floral Décor',
    pricePkr: 95000,
    perDay: false,
    icon: Flower2,
    description: 'Bespoke floral arch, chandelier stage & lighting'
  },
  {
    id: 'sound',
    name: 'Pro Sound & AV Rig',
    pricePkr: 45000,
    perDay: true,
    icon: Music,
    description: 'Line-array audio, LED wall & Qawwali acoustics'
  },
  {
    id: 'drone',
    name: 'Drone & Cinema Photography',
    pricePkr: 65000,
    perDay: false,
    icon: Camera,
    description: '4K aerial coverage & multi-cam wedding film'
  }
];

const PRESET_IMAGES = [
  {
    label: 'Royal Marquee',
    url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Grand Banquet',
    url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Luxury Farmhouse',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Skyline Rooftop',
    url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Executive Hall',
    url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80'
  },
  {
    label: 'Heritage Garden',
    url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80'
  }
];

const INITIAL_VENUES = [
  {
    id: 'ven-101',
    name: 'Royal Palm Grand Marquee',
    category: 'Wedding & Banquet',
    city: 'Lahore',
    area: 'Canal Bank Road',
    capacity: 1200,
    pricePkr: 780000,
    rating: 4.9,
    status: 'Available',
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Valet Parking', 'Central AC', 'Bridal Suite', 'In-house Catering', 'Stage & Lighting', 'Backup Generator', 'Security Staff'],
    description: 'Lahore’s iconic pillarless wedding marquee surrounded by golf-course greens, crystal chandeliers, and bespoke royal catering for grand Mehndi, Baraat, and Valima celebrations.',
    pricingRules: {
      weekendSurchargePct: 15,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 20
    }
  },
  {
    id: 'ven-102',
    name: 'Creekside Imperial Banquet',
    category: 'Wedding & Banquet',
    city: 'Karachi',
    area: 'DHA Phase 8',
    capacity: 950,
    pricePkr: 850000,
    rating: 4.9,
    status: 'Available',
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Sea View', 'Outdoor Lawn', 'Valet Parking', 'In-house Catering', 'Security Staff', 'Stage & Lighting', 'VIP Lounge'],
    description: 'Karachi’s premier coastal banquet pavilion overlooking the Arabian Sea with glass-deck stages, private cabanas, and five-star culinary hospitality.',
    pricingRules: {
      weekendSurchargePct: 20,
      discount2DayPct: 10,
      discount3to4DayPct: 16,
      discount5PlusDayPct: 22
    }
  },
  {
    id: 'ven-103',
    name: 'Margalla Crown Farmhouse',
    category: 'Farmhouses & Lawns',
    city: 'Islamabad',
    area: 'Chak Shahzad',
    capacity: 600,
    pricePkr: 540000,
    rating: 4.8,
    status: 'Available',
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Mountain View', 'Swimming Pool', 'Outdoor Lawn', 'Valet Parking', 'Backup Generator', 'Sound System'],
    description: 'Set against the serene Margalla Hills, Margalla Crown offers manicured multi-tier lawns, an infinity pool deck, and luxury suites for multi-day destination weddings.',
    pricingRules: {
      weekendSurchargePct: 15,
      discount2DayPct: 12,
      discount3to4DayPct: 18,
      discount5PlusDayPct: 25
    }
  },
  {
    id: 'ven-104',
    name: 'Shalamar Heritage Gardens',
    category: 'Heritage & Gardens',
    city: 'Lahore',
    area: 'Gulberg III',
    capacity: 800,
    pricePkr: 480000,
    rating: 4.8,
    status: 'Available',
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Outdoor Lawn', 'Central AC', 'In-house Catering', 'Bridal Suite', 'Stage & Lighting', 'Valet Parking'],
    description: 'Mughal-inspired architectural arches paired with illuminated fountains and signature Lahori banquet dining right in the heart of Gulberg.',
    pricingRules: {
      weekendSurchargePct: 12,
      discount2DayPct: 8,
      discount3to4DayPct: 14,
      discount5PlusDayPct: 20
    }
  },
  {
    id: 'ven-105',
    name: 'Clifton Skyway Rooftop',
    category: 'Rooftop Lounges',
    city: 'Karachi',
    area: 'Clifton Block 2',
    capacity: 240,
    pricePkr: 260000,
    rating: 4.9,
    status: 'Available',
    featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Sea View', 'Sound System', 'VIP Lounge', 'Valet Parking', 'High-Speed WiFi', 'Security Staff'],
    description: 'Elevated 18 floors above the coastline, blending cool sea breezes with warm lantern lighting—perfect for Nikkah dinners, Qawwali nights, and brand launches.',
    pricingRules: {
      weekendSurchargePct: 15,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 20
    }
  },
  {
    id: 'ven-106',
    name: 'Serena Executive Summit Hall',
    category: 'Corporate & Conference',
    city: 'Islamabad',
    area: 'F-5 Diplomatic Enclave',
    capacity: 500,
    pricePkr: 520000,
    rating: 4.9,
    status: 'Available',
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    amenities: ['High-Speed WiFi', 'Central AC', 'Sound System', 'Security Staff', 'VIP Lounge', 'Backup Generator', 'In-house Catering'],
    description: 'Diplomatic-grade auditorium equipped with 4K LED walls, translation booths, and executive breakout suites for multi-day international conferences and corporate summits.',
    pricingRules: {
      weekendSurchargePct: 10,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 22
    }
  },
  {
    id: 'ven-107',
    name: 'Potohar Botanical Lawns',
    category: 'Farmhouses & Lawns',
    city: 'Rawalpindi',
    area: 'Bahria Town Phase 7',
    capacity: 700,
    pricePkr: 310000,
    rating: 4.7,
    status: 'Available',
    featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Outdoor Lawn', 'Central AC', 'Valet Parking', 'Backup Generator', 'In-house Catering', 'Bridal Suite'],
    description: 'Expansive botanical lawns and fairy-light canopies designed for winter afternoon Nikkahs, Mehndi nights, and family retreats across the twin cities.',
    pricingRules: {
      weekendSurchargePct: 15,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 20
    }
  },
  {
    id: 'ven-108',
    name: 'Multan Royal Heritage Hall',
    category: 'Heritage & Gardens',
    city: 'Multan',
    area: 'DHA Multan Boulevard',
    capacity: 650,
    pricePkr: 210000,
    rating: 4.7,
    status: 'Available',
    featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Central AC', 'In-house Catering', 'Stage & Lighting', 'Valet Parking', 'Backup Generator', 'Bridal Suite'],
    description: 'A celebration of Multani blue-tile artistry and modern luxury, offering grand pillarless halls and authentic South Punjab hospitality at exceptional multi-day value.',
    pricingRules: {
      weekendSurchargePct: 10,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 20
    }
  },
  {
    id: 'ven-109',
    name: 'Khyber Imperial Courtyard',
    category: 'Wedding & Banquet',
    city: 'Peshawar',
    area: 'Hayatabad Phase 4',
    capacity: 850,
    pricePkr: 340000,
    rating: 4.8,
    status: 'Available',
    featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Valet Parking', 'Central AC', 'In-house Catering', 'Stage & Lighting', 'Security Staff', 'VIP Lounge'],
    description: 'Peshawar’s finest grand banquet courtyard combining warm Pashtun hospitality, hand-carved wooden accents, and spacious multi-day wedding halls.',
    pricingRules: {
      weekendSurchargePct: 12,
      discount2DayPct: 10,
      discount3to4DayPct: 15,
      discount5PlusDayPct: 20
    }
  }
];

const buildInitialBookings = () => {
  const today = getTodayStr();
  return [
    {
      id: 'BK-4001',
      venueId: 'ven-101',
      venueName: 'Royal Palm Grand Marquee',
      city: 'Lahore',
      customerName: 'Zainab & Bilal Siddiqui',
      phone: '+92 300 8214490',
      email: 'zainab.siddiqui@example.pk',
      eventType: '3-Day Full Wedding',
      guests: 850,
      startDate: addDaysToDateStr(today, 3),
      endDate: addDaysToDateStr(today, 5),
      totalDays: 3,
      baseDailyRate: 780000,
      weekendSurchargeTotal: 234000,
      baseMultiDaySubtotal: 2574000,
      discountPct: 15,
      discountSavedPkr: 386100,
      addons: ['Stage & Floral Décor', 'Valet & Protocol Security'],
      addonsTotal: 170000,
      taxAmount: 117895,
      grandTotalPkr: 2475795,
      effectivePerDayPkr: 825265,
      status: 'Confirmed',
      createdAt: today
    },
    {
      id: 'BK-4002',
      venueId: 'ven-102',
      venueName: 'Creekside Imperial Banquet',
      city: 'Karachi',
      customerName: 'Areeba & Saad Qureshi',
      phone: '+92 321 2298810',
      email: 'saad.qureshi@example.pk',
      eventType: '2-Day Combo (Mehndi + Baraat)',
      guests: 700,
      startDate: addDaysToDateStr(today, 6),
      endDate: addDaysToDateStr(today, 7),
      totalDays: 2,
      baseDailyRate: 850000,
      weekendSurchargeTotal: 170000,
      baseMultiDaySubtotal: 1870000,
      discountPct: 10,
      discountSavedPkr: 187000,
      addons: ['Drone & Cinema Photography'],
      addonsTotal: 65000,
      taxAmount: 87400,
      grandTotalPkr: 1835400,
      effectivePerDayPkr: 917700,
      status: 'Confirmed',
      createdAt: today
    },
    {
      id: 'BK-4003',
      venueId: 'ven-106',
      venueName: 'Serena Executive Summit Hall',
      city: 'Islamabad',
      customerName: 'TechPak Ventures Pvt Ltd',
      phone: '+92 321 5541200',
      email: 'events@techpak.pk',
      eventType: '5-Day Corporate Summit',
      guests: 400,
      startDate: addDaysToDateStr(today, 10),
      endDate: addDaysToDateStr(today, 14),
      totalDays: 5,
      baseDailyRate: 520000,
      weekendSurchargeTotal: 104000,
      baseMultiDaySubtotal: 2704000,
      discountPct: 22,
      discountSavedPkr: 594880,
      addons: ['Pro Sound & AV Rig'],
      addonsTotal: 225000,
      taxAmount: 116706,
      grandTotalPkr: 2450826,
      effectivePerDayPkr: 490165,
      status: 'Pending',
      createdAt: today
    },
    {
      id: 'BK-4004',
      venueId: 'ven-101',
      venueName: 'Royal Palm Grand Marquee',
      city: 'Lahore',
      customerName: 'Hamza Tariq Malik',
      phone: '+92 333 4459812',
      email: 'hamza.malik@example.pk',
      eventType: 'Valima Reception',
      guests: 500,
      startDate: addDaysToDateStr(today, 4),
      endDate: addDaysToDateStr(today, 5),
      totalDays: 2,
      baseDailyRate: 780000,
      weekendSurchargeTotal: 117000,
      baseMultiDaySubtotal: 1677000,
      discountPct: 10,
      discountSavedPkr: 167700,
      addons: ['Stage & Floral Décor'],
      addonsTotal: 95000,
      taxAmount: 80215,
      grandTotalPkr: 1684515,
      effectivePerDayPkr: 842258,
      status: 'Cancelled',
      createdAt: today
    }
  ];
};

const STORAGE_KEYS = {
  VENUES: 'pakvenue_conflict_pro_venues_v3',
  BOOKINGS: 'pakvenue_conflict_pro_bookings_v3'
};

// ============================================================================
// REAL-TIME DATE CONFLICT DETECTION ENGINE
// ============================================================================

/**
 * Checks if [startDate, endDate] (inclusive) overlaps with any active booking
 * (Confirmed or Pending) for the given venueId. Cancelled bookings do NOT block dates.
 */
const detectDateConflicts = (venueId, startDate, endDate, bookings, excludeBookingId = null) => {
  if (!venueId || !startDate || !endDate || endDate < startDate) {
    return { hasConflict: false, conflictingDates: [], conflictingBookings: [] };
  }

  const requestedDates = getDatesInRange(startDate, endDate);
  const requestedSet = new Set(requestedDates);

  const activeVenueBookings = bookings.filter(
    (b) =>
      b.venueId === venueId &&
      b.id !== excludeBookingId &&
      (b.status === 'Confirmed' || b.status === 'Pending')
  );

  const conflictingBookings = [];
  const conflictingDatesSet = new Set();

  for (const bk of activeVenueBookings) {
    // Inclusive range overlap: startA <= endB && startB <= endA
    if (startDate <= bk.endDate && bk.startDate <= endDate) {
      conflictingBookings.push(bk);
      const bkDates = getDatesInRange(bk.startDate, bk.endDate);
      for (const d of bkDates) {
        if (requestedSet.has(d)) {
          conflictingDatesSet.add(d);
        }
      }
    }
  }

  const conflictingDates = Array.from(conflictingDatesSet).sort();

  return {
    hasConflict: conflictingBookings.length > 0,
    conflictingDates,
    conflictingBookings
  };
};

/**
 * Finds the nearest future conflict-free window of `durationDays` for a venue.
 */
const findNextAvailableSlot = (venueId, fromStartDate, durationDays, bookings) => {
  const days = Math.max(1, Number(durationDays || 1));
  for (let offset = 1; offset <= 120; offset++) {
    // never suggest a slot before today
    const yesterday = addDaysToDateStr(getTodayStr(), -1);
    const base = fromStartDate > yesterday ? fromStartDate : yesterday;
    const candidateStart = addDaysToDateStr(base, offset);
    const candidateEnd = addDaysToDateStr(candidateStart, days - 1);
    const result = detectDateConflicts(venueId, candidateStart, candidateEnd, bookings);
    if (!result.hasConflict) {
      return { startDate: candidateStart, endDate: candidateEnd };
    }
  }
  return null;
};

/**
 * Verifies whether any two active bookings across the entire system overlap on the same venue.
 */
const auditSystemConflicts = (bookings) => {
  const active = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending');
  let conflictPairs = 0;
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i];
      const b = active[j];
      if (a.venueId === b.venueId && a.startDate <= b.endDate && b.startDate <= a.endDate) {
        conflictPairs++;
      }
    }
  }
  return conflictPairs;
};

// ============================================================================
// MULTI-DAY BOOKING PRICING ENGINE
// ============================================================================

const calculateMultiDayPricing = (venue, startDate, endDate, selectedAddonIds = []) => {
  if (!venue || !startDate || !endDate) return { valid: false, error: 'Select valid dates.' };

  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);

  if (endUtc < startUtc) {
    return { valid: false, error: 'End date must be on or after the start date.' };
  }

  const totalDays = Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;
  if (totalDays > 14) {
    return { valid: false, error: 'Maximum booking duration is 14 consecutive days.' };
  }

  const rules = venue.pricingRules || {
    weekendSurchargePct: 15,
    discount2DayPct: 10,
    discount3to4DayPct: 15,
    discount5PlusDayPct: 20
  };

  const baseRate = Number(venue.pricePkr || 0);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysList = [];

  let weekdayCount = 0;
  let weekendCount = 0;
  let weekdaySubtotal = 0;
  let weekendBaseSubtotal = 0;
  let weekendSurchargeTotal = 0;

  for (let i = 0; i < totalDays; i++) {
    const dt = new Date(startUtc + i * 24 * 60 * 60 * 1000);
    const dow = dt.getUTCDay(); // 0=Sun, 5=Fri, 6=Sat
    const isWeekend = dow === 0 || dow === 5 || dow === 6;
    const surchargeAmount = isWeekend ? Math.round(baseRate * (rules.weekendSurchargePct / 100)) : 0;
    const dayTotal = baseRate + surchargeAmount;

    if (isWeekend) {
      weekendCount++;
      weekendBaseSubtotal += baseRate;
      weekendSurchargeTotal += surchargeAmount;
    } else {
      weekdayCount++;
      weekdaySubtotal += baseRate;
    }

    daysList.push({
      dateStr: dt.toISOString().split('T')[0],
      label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      dayName: dayNames[dow],
      isWeekend,
      baseRate,
      surchargePct: isWeekend ? rules.weekendSurchargePct : 0,
      surchargeAmount,
      dayTotal
    });
  }

  const baseMultiDaySubtotal = weekdaySubtotal + weekendBaseSubtotal + weekendSurchargeTotal;

  let discountPct = 0;
  let discountTierLabel = 'Standard Single-Day Rate';
  if (totalDays === 2) {
    discountPct = rules.discount2DayPct;
    discountTierLabel = `2-Day Bundle (-${discountPct}%)`;
  } else if (totalDays >= 3 && totalDays <= 4) {
    discountPct = rules.discount3to4DayPct;
    discountTierLabel = `3–4 Day Wedding/Event Bundle (-${discountPct}%)`;
  } else if (totalDays >= 5) {
    discountPct = rules.discount5PlusDayPct;
    discountTierLabel = `5+ Day Extended Event Bundle (-${discountPct}%)`;
  }

  const discountSavedPkr = Math.round(baseMultiDaySubtotal * (discountPct / 100));
  const discountedVenueSubtotal = baseMultiDaySubtotal - discountSavedPkr;

  const selectedAddons = OPTIONAL_ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce(
    (sum, a) => sum + (a.perDay ? a.pricePkr * totalDays : a.pricePkr),
    0
  );

  const preTaxTotal = discountedVenueSubtotal + addonsTotal;
  const taxAmount = Math.round(preTaxTotal * 0.05);
  const grandTotal = preTaxTotal + taxAmount;
  const effectivePerDay = Math.round(grandTotal / totalDays);

  return {
    valid: true,
    totalDays,
    daysList,
    weekdayCount,
    weekendCount,
    weekdaySubtotal,
    weekendBaseSubtotal,
    weekendSurchargeTotal,
    baseMultiDaySubtotal,
    discountPct,
    discountTierLabel,
    discountSavedPkr,
    discountedVenueSubtotal,
    selectedAddons,
    addonsTotal,
    taxAmount,
    grandTotal,
    effectivePerDay
  };
};

const exportToCSV = (filename, headers, rows) => {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ============================================================================
// REUSABLE UI & 3D MOTION COMPONENTS
// ============================================================================

/**
 * Lazy-loaded venue image using IntersectionObserver + shimmer skeleton
 */
const LazyVenueImage = ({ src, alt, className = '' }) => {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setError(false);
  }, [src]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-[#0d1219] ${className}`}>
      {(!loaded || !inView) && !error && (
        <div className="absolute inset-0 shimmer-bg flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-[#10b981]/40 animate-pulse" />
        </div>
      )}
      {error ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1219] via-emerald-950/30 to-amber-950/25 flex flex-col items-center justify-center p-4 text-center">
          <Building2 className="w-10 h-10 text-[#d4af37]/70 mb-2" />
          <span className="text-xs font-medium tracking-widest uppercase text-slate-400">
            Pakvenue Signature Space
          </span>
        </div>
      ) : (
        inView && (
          <img
            src={src}
            alt={alt}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            className={`w-full h-full object-cover transition-all duration-700 ${
              loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            }`}
          />
        )
      )}
    </div>
  );
};

const TiltCard = ({ children, onClick, className = '', style = {} }) => {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -5.5;
    const rotateY = ((x - centerX) / centerX) * 5.5;

    setTransform(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`);
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.16
    });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
        transformStyle: 'preserve-3d',
        ...style
      }}
      className={`relative will-change-transform ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(212,175,55,0.35), transparent 60%)`
        }}
      />
      {children}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    Available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Booked: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Maintenance: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
        styles[status] || 'bg-slate-800 text-slate-300 border-slate-700'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  const [venues, setVenues] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VENUES);
      return saved ? JSON.parse(saved) : INITIAL_VENUES;
    } catch {
      return INITIAL_VENUES;
    }
  });

  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      return saved ? JSON.parse(saved) : buildInitialBookings();
    } catch {
      return buildInitialBookings();
    }
  });

  // Navigation: 'explore' | 'bookings' | 'admin'
  const [activeView, setActiveView] = useState('explore');
  const [adminTab, setAdminTab] = useState('venues'); // 'venues' | 'bookings' | 'schedule' | 'reports'

  // Explore Filters (including Check-in / Check-out Date-Range Availability Filter)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [minCapacity, setMinCapacity] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [exploreCheckIn, setExploreCheckIn] = useState('');
  const [exploreCheckOut, setExploreCheckOut] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  // Admin Table Filters & Conflict Banner
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategory, setAdminCategory] = useState('All');
  const [adminConflictBanner, setAdminConflictBanner] = useState(null);

  // Modals
  const [bookingModalState, setBookingModalState] = useState({
    venue: null,
    initialStartDate: null,
    initialEndDate: null
  });
  const [venueFormModal, setVenueFormModal] = useState({ open: false, mode: 'add', venue: null });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, venue: null });

  // Toasts
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VENUES, JSON.stringify(venues));
    } catch (err) {
      console.error('Failed to persist venues:', err);
    }
  }, [venues]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch (err) {
      console.error('Failed to persist bookings:', err);
    }
  }, [bookings]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const hasExploreDates = Boolean(exploreCheckIn && exploreCheckOut && exploreCheckOut >= exploreCheckIn);

  // Filtered Venues for Explore
  const filteredExploreVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return venues
      .filter((v) => {
        if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
        if (selectedCity !== 'All Cities' && v.city !== selectedCity) return false;
        if (v.pricePkr > maxPrice) return false;
        if (v.capacity < minCapacity) return false;
        if (availableOnly && hasExploreDates) {
          const check = detectDateConflicts(v.id, exploreCheckIn, exploreCheckOut, bookings);
          if (check.hasConflict) return false;
        }
        if (q) {
          const hay = `${v.name} ${v.city} ${v.area} ${v.category} ${v.description} ${v.amenities.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.pricePkr - b.pricePkr;
        if (sortBy === 'price-desc') return b.pricePkr - a.pricePkr;
        if (sortBy === 'capacity-desc') return b.capacity - a.capacity;
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating;
      });
  }, [
    venues,
    bookings,
    searchQuery,
    selectedCategory,
    selectedCity,
    maxPrice,
    minCapacity,
    sortBy,
    availableOnly,
    hasExploreDates,
    exploreCheckIn,
    exploreCheckOut
  ]);

  // Filtered Venues for Admin
  const filteredAdminVenues = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return venues.filter((v) => {
      if (adminCategory !== 'All' && v.category !== adminCategory) return false;
      if (q) {
        const hay = `${v.name} ${v.city} ${v.area} ${v.category} ${v.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [venues, adminSearch, adminCategory]);

  // Admin KPIs
  const kpis = useMemo(() => {
    const totalVenues = venues.length;
    const activeBookings = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending');
    const multiDayCount = activeBookings.filter((b) => Number(b.totalDays || 1) > 1).length;
    const multiDayPct = activeBookings.length > 0 ? Math.round((multiDayCount / activeBookings.length) * 100) : 0;
    const totalRevenue = activeBookings.reduce((sum, b) => sum + Number(b.grandTotalPkr || 0), 0);
    const avgDuration =
      activeBookings.length > 0
        ? (activeBookings.reduce((sum, b) => sum + Number(b.totalDays || 1), 0) / activeBookings.length).toFixed(1)
        : '0.0';
    const doubleBookingsCount = auditSystemConflicts(bookings);

    const categoryCounts = CATEGORIES.filter((c) => c !== 'All').map((cat) => ({
      category: cat,
      count: venues.filter((v) => v.category === cat).length
    }));
    const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));

    return {
      totalVenues,
      activeBookingsCount: activeBookings.length,
      multiDayPct,
      totalRevenue,
      avgDuration,
      doubleBookingsCount,
      categoryCounts,
      maxCatCount
    };
  }, [venues, bookings]);

  // Open Booking Modal (optionally pre-filling Explore dates)
  const openBookingModal = (venue, customStart = null, customEnd = null) => {
    const today = getTodayStr();
    const start = customStart || (hasExploreDates ? exploreCheckIn : addDaysToDateStr(today, 3));
    const end = customEnd || (hasExploreDates ? exploreCheckOut : addDaysToDateStr(today, 5));
    setBookingModalState({ venue, initialStartDate: start, initialEndDate: end });
  };

  // CRUD & Booking Handlers
  const handleSaveVenue = (venueData) => {
    if (venueFormModal.mode === 'add') {
      const newVenue = {
        ...venueData,
        id: `ven-${Date.now().toString().slice(-4)}`
      };
      setVenues((prev) => [newVenue, ...prev]);
      addToast(`Added "${newVenue.name}" to Pakvenue catalog.`);
    } else {
      setVenues((prev) =>
        prev.map((v) => (v.id === venueFormModal.venue.id ? { ...v, ...venueData } : v))
      );
      addToast(`Updated "${venueData.name}" and its pricing rules.`);
    }
    setVenueFormModal({ open: false, mode: 'add', venue: null });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm.venue) return;
    const target = deleteConfirm.venue;
    setVenues((prev) => prev.filter((v) => v.id !== target.id));
    setDeleteConfirm({ open: false, venue: null });
    addToast(`Removed "${target.name}" from catalog.`);
  };

  const handleCreateBooking = (bookingPayload) => {
    const venue = venues.find((v) => v.id === bookingPayload.venueId);
    if (!venue || (venue.status || 'Available') !== 'Available') {
      addToast('Booking blocked: this venue is not accepting bookings.', 'error');
      return;
    }
    if (bookingPayload.startDate < getTodayStr()) {
      addToast('Booking blocked: start date is in the past.', 'error');
      return;
    }

    // Final safety check against Date Conflict Engine
    const conflictCheck = detectDateConflicts(
      bookingPayload.venueId,
      bookingPayload.startDate,
      bookingPayload.endDate,
      bookings
    );
    if (conflictCheck.hasConflict) {
      addToast('Booking blocked: selected dates conflict with an active reservation.', 'error');
      return;
    }

    const newBooking = {
      ...bookingPayload,
      id: `BK-${Date.now().toString().slice(-4)}`,
      status: 'Pending',
      createdAt: getTodayStr()
    };
    setBookings((prev) => [newBooking, ...prev]);
    setBookingModalState({ venue: null, initialStartDate: null, initialEndDate: null });
    addToast(`Confirmed ${newBooking.totalDays}-day booking request for ${newBooking.venueName}!`);
  };

  /**
   * Admin Conflict Guard:
   * Blocks approving/re-activating a Cancelled booking if its dates now collide
   * with another active (Confirmed or Pending) booking for that venue.
   */
  const handleUpdateBookingStatus = (bookingId, newStatus) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    if (newStatus === 'Confirmed' || newStatus === 'Pending') {
      const conflict = detectDateConflicts(
        target.venueId,
        target.startDate,
        target.endDate,
        bookings,
        target.id
      );
      if (conflict.hasConflict) {
        const ref = conflict.conflictingBookings[0];
        const msg = `Double-booking blocked! #${target.id} (${formatShortDate(target.startDate)}–${formatShortDate(target.endDate)}) conflicts with active booking #${ref.id} (${ref.customerName}, ${ref.status}).`;
        setAdminConflictBanner(msg);
        addToast(msg, 'error');
        return;
      }
    }

    setAdminConflictBanner(null);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );
    addToast(
      newStatus === 'Cancelled'
        ? `Booking #${bookingId} cancelled — dates are now freed for other guests.`
        : `Booking #${bookingId} marked as ${newStatus}.`
    );
  };

  const handleDeleteBooking = (bookingId) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    addToast(`Booking #${bookingId} deleted.`);
  };

  const handleResetDemoData = () => {
    setVenues(INITIAL_VENUES);
    setBookings(buildInitialBookings());
    setAdminConflictBanner(null);
    addToast('Demo venues and upcoming bookings restored.');
  };

  // CSV Exports
  const handleExportVenuesCSV = (list, label) => {
    const headers = [
      'ID',
      'Venue Name',
      'Category',
      'City',
      'Area',
      'Capacity',
      'Daily Rate (PKR)',
      'Weekend Surcharge (%)',
      '2-Day Discount (%)',
      '3-4 Day Discount (%)',
      '5+ Day Discount (%)',
      'Rating',
      'Status'
    ];
    const rows = list.map((v) => [
      v.id,
      v.name,
      v.category,
      v.city,
      v.area,
      v.capacity,
      v.pricePkr,
      v.pricingRules?.weekendSurchargePct ?? 15,
      v.pricingRules?.discount2DayPct ?? 10,
      v.pricingRules?.discount3to4DayPct ?? 15,
      v.pricingRules?.discount5PlusDayPct ?? 20,
      v.rating,
      v.status
    ]);
    exportToCSV(`pakvenue_${label}_${getTodayStr()}.csv`, headers, rows);
    addToast(`Exported ${list.length} venues to CSV.`);
  };

  const handleExportBookingsCSV = () => {
    const headers = [
      'Booking ID',
      'Customer Name',
      'Phone',
      'Email',
      'Venue Name',
      'City',
      'Event Type',
      'Guests',
      'Start Date',
      'End Date',
      'Total Days',
      'Base Daily Rate (PKR)',
      'Weekend Surcharge (PKR)',
      'Multi-Day Discount (%)',
      'Discount Saved (PKR)',
      'Add-ons (PKR)',
      'Tax 5% (PKR)',
      'Grand Total (PKR)',
      'Status'
    ];
    const rows = bookings.map((b) => [
      b.id,
      b.customerName,
      b.phone,
      b.email,
      b.venueName,
      b.city,
      b.eventType,
      b.guests,
      b.startDate,
      b.endDate,
      b.totalDays,
      b.baseDailyRate,
      b.weekendSurchargeTotal,
      b.discountPct,
      b.discountSavedPkr,
      b.addonsTotal,
      b.taxAmount,
      b.grandTotalPkr,
      b.status
    ]);
    exportToCSV(`pakvenue_schedule_revenue_${getTodayStr()}.csv`, headers, rows);
    addToast(`Exported ${bookings.length} bookings & schedule rows to CSV.`);
  };

  return (
    <div className="min-h-screen bg-[#06080c] text-slate-100 font-sans selection:bg-[#10b981]/30 selection:text-emerald-200 relative overflow-x-hidden">
      {/* Custom Keyframes */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shimmer-bg {
          background: linear-gradient(90deg, #0d1219 25%, #192231 50%, #0d1219 75%);
          background-size: 200% 100%;
          animation: shimmer 1.6s infinite linear;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fade-up {
          animation: fadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.94) translateY(12px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-modal-pop {
          animation: modalPop 0.26s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes conflictPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.65); }
          50% { box-shadow: 0 0 0 5px rgba(244, 63, 94, 0); }
        }
        .conflict-pulse {
          animation: conflictPulse 1.5s infinite;
        }
        @keyframes floatOrb {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(26px, -18px) scale(1.06); }
        }
        .orb-float {
          animation: floatOrb 13s ease-in-out infinite;
        }
      `}</style>

      {/* Ambient Obsidian Glow Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="orb-float absolute -top-32 -left-24 w-[440px] h-[440px] rounded-full bg-[#10b981]/10 blur-[130px]" />
        <div
          className="orb-float absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-[#d4af37]/10 blur-[140px]"
          style={{ animationDelay: '-4s' }}
        />
      </div>

      {/* ====================================================================
          NAVIGATION BAR
      ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06080c]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand */}
          <div
            onClick={() => setActiveView('explore')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10b981] via-emerald-600 to-[#d4af37] p-[1px] shadow-lg shadow-[#10b981]/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-[11px] bg-[#06080c] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#d4af37]" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-emerald-200 to-[#d4af37] bg-clip-text text-transparent">
                Pakvenue
              </h1>
              <p className="text-[10px] tracking-widest uppercase text-slate-400 -mt-0.5 hidden sm:block">
                Conflict-Free Luxury Spaces
              </p>
            </div>
          </div>

          {/* 3-Tab Navigation */}
          <nav className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-full bg-[#0d1219] border border-white/10">
            {[
              { id: 'explore', label: 'Explore Venues', icon: Compass },
              { id: 'bookings', label: 'My Bookings', icon: Receipt, badge: bookings.length },
              {
                id: 'admin',
                label: 'Admin Panel',
                icon: ShieldCheck,
                badge: bookings.filter((b) => b.status === 'Pending').length || undefined
              }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'bg-gradient-to-r from-[#10b981] to-emerald-600 text-white shadow-md shadow-[#10b981]/25'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                  <span className="md:hidden">{item.label.split(' ')[0]}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] rounded-full font-semibold ${
                        active ? 'bg-black/25 text-white' : 'bg-white/10 text-[#d4af37]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT
      ==================================================================== */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* VIEW 1: EXPLORE VENUES */}
        {activeView === 'explore' && (
          <div key="explore" className="animate-fade-up space-y-7">
            {/* Hero & Filters */}
            <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0d1219] via-[#0d1219]/95 to-emerald-950/30 p-6 sm:p-9 backdrop-blur-xl">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#d4af37] text-xs font-medium">
                    <CalendarCheck2 className="w-3.5 h-3.5" />
                    <span>Real-Time Date Conflict Protection • Multi-Day Bundles up to 25% Off</span>
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                    Pakistan’s Premier{' '}
                    <span className="bg-gradient-to-r from-[#10b981] to-[#d4af37] bg-clip-text text-transparent">
                      Luxury Venues
                    </span>
                  </h2>
                  <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                    Check live availability across Karachi, Lahore, Islamabad, Rawalpindi, Multan, and Peshawar with instant multi-day PKR pricing and zero double-bookings.
                  </p>
                </div>

                {/* Live Quick Stats */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="px-4 py-2.5 rounded-2xl bg-[#06080c]/80 border border-white/10 text-center">
                    <span className="text-lg font-bold text-white block">{venues.length}</span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">Venues</span>
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-[#06080c]/80 border border-[#10b981]/30 text-center">
                    <span className="text-lg font-bold text-[#10b981] block">0</span>
                    <span className="text-[10px] uppercase tracking-wider text-emerald-300">Conflicts</span>
                  </div>
                </div>
              </div>

              {/* Search & Filter Row 1 */}
              <div className="mt-7 grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search venue, city, area, or amenity..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#10b981]/60 transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-[#06080c] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#10b981]/60"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c} className="bg-[#06080c]">{c}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <select
                    value={minCapacity}
                    onChange={(e) => setMinCapacity(Number(e.target.value))}
                    className="w-full px-3.5 py-3 rounded-xl bg-[#06080c] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#10b981]/60"
                  >
                    <option value={0} className="bg-[#06080c]">Any Capacity</option>
                    <option value={250} className="bg-[#06080c]">250+ Guests</option>
                    <option value={500} className="bg-[#06080c]">500+ Guests</option>
                    <option value={800} className="bg-[#06080c]">800+ Guests</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-[#06080c] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#10b981]/60"
                  >
                    <option value="featured" className="bg-[#06080c]">Sort: Featured</option>
                    <option value="price-asc" className="bg-[#06080c]">Daily Rate: Low to High</option>
                    <option value="price-desc" className="bg-[#06080c]">Daily Rate: High to Low</option>
                    <option value="capacity-desc" className="bg-[#06080c]">Highest Capacity</option>
                    <option value="rating-desc" className="bg-[#06080c]">Highest Rated</option>
                  </select>
                </div>
              </div>

              {/* Date-Range Availability Filter Bar */}
              <div className="mt-3 p-3.5 rounded-2xl bg-[#06080c]/90 border border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-3 flex items-center gap-2">
                  <CalendarRange className="w-4 h-4 text-[#d4af37] shrink-0" />
                  <span className="text-xs font-semibold text-slate-200">Check Availability:</span>
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="date"
                    value={exploreCheckIn}
                    onChange={(e) => {
                      setExploreCheckIn(e.target.value);
                      if (!exploreCheckOut || e.target.value > exploreCheckOut) {
                        setExploreCheckOut(e.target.value);
                      }
                    }}
                    aria-label="Check-in Date"
                    className="w-full px-3 py-2 rounded-xl bg-[#0d1219] border border-white/10 text-xs text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="date"
                    value={exploreCheckOut}
                    min={exploreCheckIn || undefined}
                    onChange={(e) => setExploreCheckOut(e.target.value)}
                    aria-label="Check-out Date"
                    className="w-full px-3 py-2 rounded-xl bg-[#0d1219] border border-white/10 text-xs text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAvailableOnly((prev) => !prev)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                      availableOnly
                        ? 'bg-[#10b981]/20 text-emerald-300 border-[#10b981]/50'
                        : 'bg-[#0d1219] text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${
                        availableOnly ? 'bg-[#10b981] border-[#10b981]' : 'border-slate-500'
                      }`}
                    >
                      {availableOnly && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                    </span>
                    Available Only
                  </button>
                  {(exploreCheckIn || exploreCheckOut) && (
                    <button
                      type="button"
                      onClick={() => {
                        setExploreCheckIn('');
                        setExploreCheckOut('');
                        setAvailableOnly(false);
                      }}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                      title="Clear dates"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Max Daily Budget Slider */}
              <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 max-w-md">
                  <SlidersHorizontal className="w-4 h-4 text-[#d4af37] shrink-0" />
                  <span className="text-xs text-slate-400 whitespace-nowrap">Max Daily Rate:</span>
                  <input
                    type="range"
                    min={150000}
                    max={1000000}
                    step={50000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#10b981] cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-[#10b981] whitespace-nowrap min-w-[115px] text-right">
                    {formatPKR(maxPrice)}/day
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  Showing <strong className="text-white">{filteredExploreVenues.length}</strong> of {venues.length} venues
                </span>
              </div>
            </section>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-300 border ${
                      active
                        ? 'bg-gradient-to-r from-[#10b981] to-emerald-600 text-white border-[#10b981]/50 shadow-lg shadow-[#10b981]/20'
                        : 'bg-[#0d1219] text-slate-400 border-white/10 hover:text-white hover:border-white/20'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* 3D Venue Cards Grid */}
            {filteredExploreVenues.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0d1219] p-12 text-center space-y-4">
                <Building2 className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-semibold text-white">No venues match your current filters</h3>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedCity('All Cities');
                    setMaxPrice(1000000);
                    setMinCapacity(0);
                    setExploreCheckIn('');
                    setExploreCheckOut('');
                    setAvailableOnly(false);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExploreVenues.map((venue, index) => {
                  const maxDiscount = venue.pricingRules?.discount5PlusDayPct ?? 20;
                  const exploreConflict = hasExploreDates
                    ? detectDateConflicts(venue.id, exploreCheckIn, exploreCheckOut, bookings)
                    : null;

                  return (
                    <TiltCard
                      key={venue.id}
                      onClick={() => openBookingModal(venue)}
                      style={{ animationDelay: `${index * 50}ms` }}
                      className={`animate-fade-up group cursor-pointer rounded-2xl bg-[#0d1219] border overflow-hidden shadow-xl shadow-black/50 flex flex-col ${
                        exploreConflict?.hasConflict
                          ? 'border-[#f43f5e]/45 hover:border-[#f43f5e]'
                          : 'border-white/10 hover:border-[#10b981]/50'
                      }`}
                    >
                      <div className="relative h-56 overflow-hidden">
                        <LazyVenueImage
                          src={venue.imageUrl}
                          alt={venue.name}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1219] via-[#0d1219]/20 to-transparent" />

                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#06080c]/85 backdrop-blur-md text-[#d4af37] border border-[#d4af37]/30">
                            {venue.category}
                          </span>

                          {/* Dynamic Date Availability Badge OR Multi-Day Savings Badge */}
                          {exploreConflict ? (
                            exploreConflict.hasConflict ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#f43f5e]/25 backdrop-blur-md text-rose-200 border border-[#f43f5e]/50">
                                <AlertOctagon className="w-3 h-3" />
                                Booked ({exploreConflict.conflictingDates.length}d conflict)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#10b981]/25 backdrop-blur-md text-emerald-200 border border-[#10b981]/50">
                                <CheckCircle2 className="w-3 h-3" />
                                Available for Dates
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#10b981]/20 backdrop-blur-md text-emerald-300 border border-[#10b981]/40">
                              <Tag className="w-3 h-3" />
                              Save up to {maxDiscount}%
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between z-10">
                          <div className="flex items-center gap-1.5 text-xs text-slate-200 bg-[#06080c]/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10">
                            <MapPin className="w-3.5 h-3.5 text-[#10b981]" />
                            <span>{venue.area}, {venue.city}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-semibold text-[#d4af37] bg-[#06080c]/85 backdrop-blur-md px-2 py-1 rounded-lg border border-[#d4af37]/25">
                            <Star className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                            <span>{venue.rating}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <h3 className="text-lg font-bold text-white group-hover:text-[#10b981] transition-colors line-clamp-1">
                            {venue.name}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                            {venue.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {venue.amenities.slice(0, 3).map((am) => (
                              <span
                                key={am}
                                className="px-2 py-0.5 rounded-md text-[11px] bg-white/5 text-slate-300 border border-white/5"
                              >
                                {am}
                              </span>
                            ))}
                            {venue.amenities.length > 3 && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#10b981]/10 text-emerald-300">
                                +{venue.amenities.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                          <div>
                            <span className="text-[11px] text-slate-500 block">Base Daily Rate</span>
                            <span className="text-base font-bold text-[#d4af37]">
                              {formatPKR(venue.pricePkr)}
                              <span className="text-xs font-normal text-slate-400"> /day</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="flex items-center gap-1 text-xs text-slate-300">
                              <Users className="w-3.5 h-3.5 text-[#10b981]" />
                              <span>{venue.capacity}</span>
                            </div>
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10b981]/15 border border-[#10b981]/30 text-xs font-semibold text-emerald-300 group-hover:bg-[#10b981] group-hover:text-white transition-colors">
                              Book Now
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: MY BOOKINGS */}
        {activeView === 'bookings' && (
          <div key="bookings" className="animate-fade-up space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">My Bookings</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Manage your reservations. Cancelling a booking immediately frees those dates across the live calendar.
                </p>
              </div>
              <button
                onClick={() => setActiveView('explore')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Book Another Venue
              </button>
            </div>

            {bookings.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#0d1219] p-12 text-center space-y-3">
                <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-semibold text-white">No bookings yet</h3>
                <p className="text-sm text-slate-400">Explore our luxury venues to reserve your event dates.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-white/10 bg-[#0d1219] p-5 sm:p-6 space-y-4 hover:border-[#10b981]/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-slate-500">#{b.id}</span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#10b981]/15 text-emerald-300 border border-[#10b981]/30">
                            {b.totalDays} {b.totalDays === 1 ? 'Day' : 'Days'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mt-1">{b.venueName}</h3>
                        <p className="text-xs text-slate-400">
                          {b.city} • {b.eventType} • {b.guests} Guests
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#06080c] border border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-200">
                        <CalendarRange className="w-4 h-4 text-[#d4af37]" />
                        <span className="font-medium">
                          {formatDisplayDate(b.startDate)} → {formatDisplayDate(b.endDate)}
                        </span>
                      </div>
                      <span className="text-slate-400">Booked by {b.customerName}</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      {b.discountSavedPkr > 0 && (
                        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#10b981]/10 border border-[#10b981]/25 text-emerald-300">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Percent className="w-3.5 h-3.5" />
                            Multi-Day Bundle Savings ({b.discountPct}% off)
                          </span>
                          <span className="font-bold">-{formatPKR(b.discountSavedPkr)}</span>
                        </div>
                      )}
                      {b.addons && b.addons.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {b.addons.map((addon) => (
                            <span
                              key={addon}
                              className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                            >
                              + {addon}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] text-slate-500 block">Grand Total (incl. 5% tax)</span>
                        <span className="text-lg font-bold text-[#d4af37]">{formatPKR(b.grandTotalPkr)}</span>
                      </div>
                      {b.status !== 'Cancelled' ? (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Cancel Booking & Free Dates
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Dates released</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: ADMIN COMMAND CENTER */}
        {activeView === 'admin' && (
          <div key="admin" className="animate-fade-up space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Admin Command Center</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Conflict-protected schedule management, venue pricing CRUD, and instant CSV analytics.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleResetDemoData}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d1219] hover:bg-white/5 border border-white/10 text-xs sm:text-sm text-slate-300 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Demo Data
                </button>
                <button
                  onClick={() => setVenueFormModal({ open: true, mode: 'add', venue: null })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#10b981] to-emerald-600 hover:from-emerald-500 hover:to-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-[#10b981]/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add New Venue
                </button>
              </div>
            </div>

            {/* 6 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Total Venues</span>
                  <Building2 className="w-4 h-4 text-[#10b981]" />
                </div>
                <p className="text-2xl font-bold text-white mt-2">{kpis.totalVenues}</p>
                <p className="text-[11px] text-emerald-400 mt-0.5">6 cities</p>
              </div>

              <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Active Bookings</span>
                  <Calendar className="w-4 h-4 text-[#d4af37]" />
                </div>
                <p className="text-2xl font-bold text-white mt-2">{kpis.activeBookingsCount}</p>
                <p className="text-[11px] text-amber-300 mt-0.5">
                  {bookings.filter((b) => b.status === 'Pending').length} pending
                </p>
              </div>

              <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Revenue</span>
                  <TrendingUp className="w-4 h-4 text-[#d4af37]" />
                </div>
                <p className="text-lg font-bold text-[#d4af37] mt-2 truncate">{formatPKR(kpis.totalRevenue)}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Projected active</p>
              </div>

              <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Multi-Day %</span>
                  <CalendarRange className="w-4 h-4 text-[#10b981]" />
                </div>
                <p className="text-2xl font-bold text-emerald-300 mt-2">{kpis.multiDayPct}%</p>
                <p className="text-[11px] text-slate-400 mt-0.5">2+ day combos</p>
              </div>

              <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Avg Duration</span>
                  <Clock className="w-4 h-4 text-[#10b981]" />
                </div>
                <p className="text-2xl font-bold text-white mt-2">{kpis.avgDuration}d</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Per event</p>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  kpis.doubleBookingsCount === 0
                    ? 'bg-emerald-950/20 border-[#10b981]/35'
                    : 'bg-rose-950/30 border-[#f43f5e]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-300 uppercase tracking-wider">Conflict Guard</span>
                  <ShieldCheck
                    className={`w-4 h-4 ${
                      kpis.doubleBookingsCount === 0 ? 'text-[#10b981]' : 'text-[#f43f5e]'
                    }`}
                  />
                </div>
                <p
                  className={`text-sm font-bold mt-2.5 ${
                    kpis.doubleBookingsCount === 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {kpis.doubleBookingsCount === 0
                    ? '0 Double-Bookings'
                    : `${kpis.doubleBookingsCount} Conflict(s)`}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Verified live</p>
              </div>
            </div>

            {/* Category Distribution Progress Bars */}
            <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#d4af37]" />
                  Venue Category Distribution
                </h3>
                <span className="text-xs text-slate-400">{venues.length} Total Properties</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {kpis.categoryCounts.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 truncate pr-2">{item.category}</span>
                      <span className="text-[#d4af37] font-semibold">{item.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#06080c] overflow-hidden border border-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#10b981] to-[#d4af37] transition-all duration-700"
                        style={{ width: `${(item.count / kpis.maxCatCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Admin Sub-Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-px overflow-x-auto">
              {[
                { id: 'venues', label: 'Manage Venues & Pricing', icon: Building2, count: venues.length },
                { id: 'bookings', label: 'Booking Management', icon: Calendar, count: bookings.length },
                { id: 'schedule', label: 'Availability & Schedule', icon: CalendarCheck2 },
                { id: 'reports', label: 'CSV Reports', icon: FileSpreadsheet }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = adminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#10b981] text-emerald-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-white/10 text-slate-300">
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ADMIN TAB 1: MANAGE VENUES */}
            {adminTab === 'venues' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="Filter venues by name, city, or status..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#10b981]/60"
                    />
                  </div>
                  <select
                    value={adminCategory}
                    onChange={(e) => setAdminCategory(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#10b981]/60"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#06080c]">{c}</option>
                    ))}
                  </select>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d1219] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-[#06080c]/70 text-xs uppercase tracking-wider text-slate-400">
                          <th className="py-3.5 px-4">Venue</th>
                          <th className="py-3.5 px-4">Category / City</th>
                          <th className="py-3.5 px-4">Daily Rate</th>
                          <th className="py-3.5 px-4">Multi-Day Rules</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-sm">
                        {filteredAdminVenues.map((v) => (
                          <tr key={v.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <LazyVenueImage
                                  src={v.imageUrl}
                                  alt={v.name}
                                  className="w-12 h-10 rounded-lg shrink-0 border border-white/10"
                                />
                                <div>
                                  <p className="font-semibold text-white">{v.name}</p>
                                  <p className="text-xs text-slate-500">{v.capacity} guests • {v.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-slate-200">{v.category}</p>
                              <p className="text-xs text-slate-400">{v.area}, {v.city}</p>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-[#d4af37]">
                              {formatPKR(v.pricePkr)}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-300 space-y-0.5">
                              <p className="text-amber-300">Wknd: +{v.pricingRules?.weekendSurchargePct ?? 15}%</p>
                              <p className="text-emerald-300">
                                Disc: {v.pricingRules?.discount2DayPct ?? 10}% / {v.pricingRules?.discount3to4DayPct ?? 15}% / {v.pricingRules?.discount5PlusDayPct ?? 20}%
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <StatusBadge status={v.status} />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setVenueFormModal({ open: true, mode: 'edit', venue: v })}
                                  className="p-2 rounded-lg bg-[#06080c] hover:bg-[#10b981]/20 text-slate-300 hover:text-emerald-300 border border-white/10 transition-colors"
                                  title="Edit Venue & Pricing Rules"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm({ open: true, venue: v })}
                                  className="p-2 rounded-lg bg-[#06080c] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/10 transition-colors"
                                  title="Delete Venue"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ADMIN TAB 2: BOOKING MANAGEMENT WITH CONFLICT GUARD */}
            {adminTab === 'bookings' && (
              <div className="space-y-4">
                {adminConflictBanner && (
                  <div className="rounded-2xl bg-rose-500/15 border border-[#f43f5e]/50 p-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <AlertOctagon className="w-5 h-5 text-[#f43f5e] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-rose-200">Admin Conflict Guard Triggered</p>
                        <p className="text-xs text-rose-300 mt-0.5">{adminConflictBanner}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setAdminConflictBanner(null)}
                      className="p-1 rounded-lg hover:bg-white/10 text-rose-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="rounded-2xl border border-white/10 bg-[#0d1219] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-[#06080c]/70 text-xs uppercase tracking-wider text-slate-400">
                          <th className="py-3.5 px-4">Booking / Customer</th>
                          <th className="py-3.5 px-4">Venue</th>
                          <th className="py-3.5 px-4">Date Range & Days</th>
                          <th className="py-3.5 px-4">Total (PKR)</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Actions (Conflict-Guarded)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-sm">
                        {bookings.map((b) => (
                          <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-white">{b.customerName}</p>
                              <p className="text-xs text-slate-400">#{b.id} • {b.phone}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-slate-200 font-medium">{b.venueName}</p>
                              <p className="text-xs text-slate-500">{b.city} • {b.guests} guests</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-xs text-slate-200 font-medium">
                                {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)}
                              </p>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#10b981]/15 text-emerald-300">
                                {b.totalDays} {b.totalDays === 1 ? 'Day' : 'Days'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#d4af37]">
                              {formatPKR(b.grandTotalPkr)}
                            </td>
                            <td className="py-3.5 px-4">
                              <StatusBadge status={b.status} />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'Confirmed')}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#10b981]/15 hover:bg-[#10b981]/30 text-emerald-300 border border-[#10b981]/30 transition-colors"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'Pending')}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition-colors"
                                >
                                  Pending
                                </button>
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleDeleteBooking(b.id)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/25 text-slate-400 hover:text-rose-300 border border-white/10 transition-colors"
                                  title="Delete Booking"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ADMIN TAB 3: VENUE AVAILABILITY & OCCUPANCY SCHEDULE */}
            {adminTab === 'schedule' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#0d1219] border border-[#10b981]/30 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-[#10b981]/15 text-[#10b981]">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {kpis.doubleBookingsCount === 0
                          ? '0 Double-Bookings Verified Across All Venues'
                          : `${kpis.doubleBookingsCount} Overlapping Conflict(s) Detected`}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Active Confirmed and Pending date blocks are shown below. Cancelled bookings do not block dates.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {venues.map((v) => {
                    const activeBlocks = bookings
                      .filter(
                        (b) =>
                          b.venueId === v.id && (b.status === 'Confirmed' || b.status === 'Pending')
                      )
                      .sort((a, b) => a.startDate.localeCompare(b.startDate));

                    return (
                      <div
                        key={v.id}
                        className="rounded-2xl bg-[#0d1219] border border-white/10 p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-white text-sm">{v.name}</h4>
                            <p className="text-xs text-slate-400">{v.city} • {v.category}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/5 text-slate-300 border border-white/10">
                            {activeBlocks.length} Active {activeBlocks.length === 1 ? 'Block' : 'Blocks'}
                          </span>
                        </div>

                        {activeBlocks.length === 0 ? (
                          <div className="p-3 rounded-xl bg-[#06080c] border border-[#10b981]/20 text-xs text-emerald-300 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            Fully open — no upcoming reserved dates.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {activeBlocks.map((bk) => (
                              <div
                                key={bk.id}
                                className="p-3 rounded-xl bg-[#06080c] border border-rose-500/25 flex items-center justify-between gap-2 text-xs"
                              >
                                <div>
                                  <span className="font-semibold text-rose-200 block">
                                    {formatShortDate(bk.startDate)} → {formatShortDate(bk.endDate)} ({bk.totalDays}d)
                                  </span>
                                  <span className="text-slate-400">
                                    #{bk.id} • {bk.customerName}
                                  </span>
                                </div>
                                <StatusBadge status={bk.status} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ADMIN TAB 4: CSV REPORTS */}
            {adminTab === 'reports' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-white/10 bg-[#0d1219] p-6 flex flex-col justify-between gap-4">
                  <div>
                    <FileSpreadsheet className="w-8 h-8 text-[#10b981] mb-3" />
                    <h3 className="text-base font-bold text-white">All Venues & Pricing Rules</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Exports all {venues.length} venues with daily rates, weekend surcharges, and 2 / 3–4 / 5+ day discount percentages.
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportVenuesCSV(venues, 'all_venues')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Export All Venues CSV
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d1219] p-6 flex flex-col justify-between gap-4">
                  <div>
                    <SlidersHorizontal className="w-8 h-8 text-[#d4af37] mb-3" />
                    <h3 className="text-base font-bold text-white">Filtered Venues Report</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Exports the {filteredExploreVenues.length} venues currently matching your Explore search, city, & availability criteria.
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportVenuesCSV(filteredExploreVenues, 'filtered_venues')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] border border-[#d4af37]/30 text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Export Filtered Venues CSV
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d1219] p-6 flex flex-col justify-between gap-4">
                  <div>
                    <CalendarRange className="w-8 h-8 text-sky-400 mb-3" />
                    <h3 className="text-base font-bold text-white">Bookings, Schedule & Revenue</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Exports all {bookings.length} bookings with Start/End Dates, Days, Weekend Surcharge, Discount Saved, Add-ons, and Grand Total.
                    </p>
                  </div>
                  <button
                    onClick={handleExportBookingsCSV}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Export Schedule & Revenue CSV
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ====================================================================
          MODALS
      ==================================================================== */}
      {bookingModalState.venue && (
        <MultiDayBookingModal
          venue={bookingModalState.venue}
          allVenues={venues}
          bookings={bookings}
          initialStartDate={bookingModalState.initialStartDate}
          initialEndDate={bookingModalState.initialEndDate}
          onSwitchVenue={(altVenue, sDate, eDate) =>
            setBookingModalState({ venue: altVenue, initialStartDate: sDate, initialEndDate: eDate })
          }
          onClose={() =>
            setBookingModalState({ venue: null, initialStartDate: null, initialEndDate: null })
          }
          onSubmit={handleCreateBooking}
        />
      )}

      {venueFormModal.open && (
        <VenueFormModal
          mode={venueFormModal.mode}
          initialVenue={venueFormModal.venue}
          onClose={() => setVenueFormModal({ open: false, mode: 'add', venue: null })}
          onSave={handleSaveVenue}
        />
      )}

      {deleteConfirm.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="animate-modal-pop w-full max-w-md rounded-2xl bg-[#0d1219] border border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Delete Venue?</h3>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Are you sure you want to remove <strong className="text-white">{deleteConfirm.venue?.name}</strong> from Pakvenue? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirm({ open: false, venue: null })}
                className="px-4 py-2 rounded-xl bg-[#06080c] hover:bg-white/5 text-slate-300 text-sm font-medium border border-white/10"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-modal-pop pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0d1219]/95 border shadow-2xl backdrop-blur-xl text-sm text-white ${
              t.type === 'error' ? 'border-[#f43f5e]/60' : 'border-[#10b981]/45'
            }`}
          >
            {t.type === 'error' ? (
              <AlertOctagon className="w-4 h-4 text-[#f43f5e] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// INTERACTIVE VENUE AVAILABILITY CALENDAR COMPONENT
// ============================================================================

const VenueAvailabilityCalendar = ({
  venueId,
  bookings,
  startDate,
  endDate,
  conflictingDates,
  onSelectRange
}) => {
  const initialDate = startDate ? new Date(`${startDate}T00:00:00Z`) : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getUTCMonth());
  const [pickingEnd, setPickingEnd] = useState(false);

  useEffect(() => {
    if (startDate) {
      const [y, m] = startDate.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [venueId]);

  // Build map of booked dates for this venue (Confirmed & Pending only)
  const bookedDateMap = useMemo(() => {
    const map = {};
    bookings
      .filter((b) => b.venueId === venueId && (b.status === 'Confirmed' || b.status === 'Pending'))
      .forEach((bk) => {
        getDatesInRange(bk.startDate, bk.endDate).forEach((d) => {
          map[d] = bk;
        });
      });
    return map;
  }, [venueId, bookings]);

  const conflictSet = useMemo(() => new Set(conflictingDates || []), [conflictingDates]);
  const selectedSet = useMemo(() => new Set(getDatesInRange(startDate, endDate)), [startDate, endDate]);

  const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
  const startDow = firstDayOfMonth.getUTCDay();
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  const monthLabel = firstDayOfMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (dateStr) => {
    if (!pickingEnd) {
      onSelectRange(dateStr, dateStr);
      setPickingEnd(true);
    } else {
      if (dateStr < startDate) {
        onSelectRange(dateStr, startDate);
      } else {
        onSelectRange(startDate, dateStr);
      }
      setPickingEnd(false);
    }
  };

  const cells = [];
  for (let i = 0; i < startDow; i++) {
    cells.push(<div key={`empty-${i}`} className="h-9" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dow = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
    const isWeekend = dow === 0 || dow === 5 || dow === 6;
    const bookedBy = bookedDateMap[dateStr];
    const isSelected = selectedSet.has(dateStr);
    const isConflict = conflictSet.has(dateStr);

    let cellClasses =
      'bg-[#06080c] text-slate-200 border-white/10 hover:border-[#10b981]/60 hover:bg-[#10b981]/10';
    let title = isWeekend ? 'Available (Weekend Peak)' : 'Available';

    if (isConflict) {
      cellClasses =
        'bg-[#f43f5e]/30 text-white border-[#f43f5e] font-bold conflict-pulse';
      title = `CONFLICT: Reserved by ${bookedBy?.customerName} (#${bookedBy?.id})`;
    } else if (bookedBy) {
      cellClasses =
        'bg-rose-950/40 text-rose-300/70 border-rose-500/30 line-through';
      title = `Reserved (${bookedBy.status}) — #${bookedBy.id}`;
    } else if (isSelected) {
      cellClasses =
        'bg-[#d4af37]/25 text-[#d4af37] border-[#d4af37] font-bold';
      title = 'Selected Date';
    }

    cells.push(
      <button
        key={dateStr}
        type="button"
        onClick={() => handleDayClick(dateStr)}
        title={title}
        className={`relative h-9 rounded-lg border text-xs flex items-center justify-center transition-all ${cellClasses}`}
      >
        <span>{day}</span>
        {isWeekend && !bookedBy && !isConflict && (
          <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#d4af37]" />
        )}
      </button>
    );
  }

  return (
    <div className="rounded-2xl bg-[#0d1219] border border-white/10 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Live Availability Calendar
          </h4>
          <p className="text-[11px] text-slate-400">
            {pickingEnd ? 'Click an end date to complete range' : 'Click any date to set start & end'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg bg-[#06080c] hover:bg-white/10 border border-white/10 text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-white min-w-[115px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg bg-[#06080c] hover:bg-white/10 border border-white/10 text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className={d === 'Fri' || d === 'Sat' || d === 'Sun' ? 'text-[#d4af37]/80' : ''}>
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5">{cells}</div>

      {/* Legend */}
      <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-[#d4af37]/30 border border-[#d4af37]" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-rose-950/60 border border-rose-500/40" />
          Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-[#f43f5e]/40 border border-[#f43f5e]" />
          Conflict
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
          Weekend Peak (Fri–Sun)
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// MULTI-DAY BOOKING + CONFLICT DETECTION MODAL
// ============================================================================

const MultiDayBookingModal = ({
  venue,
  allVenues,
  bookings,
  initialStartDate,
  initialEndDate,
  onSwitchVenue,
  onClose,
  onSubmit
}) => {
  const [startDate, setStartDate] = useState(initialStartDate || addDaysToDateStr(getTodayStr(), 3));
  const [endDate, setEndDate] = useState(initialEndDate || addDaysToDateStr(getTodayStr(), 5));
  const [selectedAddonIds, setSelectedAddonIds] = useState(['decor']);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('3-Day Full Wedding');
  const [guests, setGuests] = useState(Math.min(400, venue.capacity));
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialStartDate) setStartDate(initialStartDate);
    if (initialEndDate) setEndDate(initialEndDate);
  }, [venue.id, initialStartDate, initialEndDate]);

  const pricing = useMemo(
    () => calculateMultiDayPricing(venue, startDate, endDate, selectedAddonIds),
    [venue, startDate, endDate, selectedAddonIds]
  );

  // Real-Time Date Conflict Check
  const conflictResult = useMemo(
    () => detectDateConflicts(venue.id, startDate, endDate, bookings),
    [venue.id, startDate, endDate, bookings]
  );

  // Smart Resolution: Up to 2 alternative free venues in same city/category
  const alternativeVenues = useMemo(() => {
    if (!conflictResult.hasConflict) return [];
    const candidates = allVenues.filter((v) => {
      if (v.id === venue.id || (v.status || 'Available') !== 'Available') return false;
      const check = detectDateConflicts(v.id, startDate, endDate, bookings);
      return !check.hasConflict;
    });
    // Prioritize same city or same category
    candidates.sort((a, b) => {
      const scoreA = (a.city === venue.city ? 2 : 0) + (a.category === venue.category ? 1 : 0);
      const scoreB = (b.city === venue.city ? 2 : 0) + (b.category === venue.category ? 1 : 0);
      return scoreB - scoreA;
    });
    return candidates.slice(0, 2);
  }, [conflictResult.hasConflict, allVenues, venue, startDate, endDate, bookings]);

  const handleFindNextSlot = () => {
    const duration = pricing.valid ? pricing.totalDays : 1;
    const nextSlot = findNextAvailableSlot(venue.id, startDate, duration, bookings);
    if (nextSlot) {
      setStartDate(nextSlot.startDate);
      setEndDate(nextSlot.endDate);
      setFormError('');
    }
  };

  const applyPreset = (days, label) => {
    const newEnd = addDaysToDateStr(startDate, days - 1);
    setEndDate(newEnd);
    setEventType(label);
  };

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((venue.status || 'Available') !== 'Available') {
      setFormError('This venue is not accepting bookings right now.');
      return;
    }
    if (!startDate || startDate < getTodayStr()) {
      setFormError('Start date cannot be in the past.');
      return;
    }
    if (conflictResult.hasConflict) {
      setFormError('Cannot confirm: selected dates overlap with an existing booking.');
      return;
    }
    if (!pricing.valid) {
      setFormError(pricing.error);
      return;
    }
    if (!customerName.trim() || !phone.trim() || !email.trim()) {
      setFormError('Please fill in your Full Name, Phone Number, and Email.');
      return;
    }
    if (Number(guests) > venue.capacity) {
      setFormError(`Guest count cannot exceed maximum capacity of ${venue.capacity}.`);
      return;
    }

    onSubmit({
      venueId: venue.id,
      venueName: venue.name,
      city: venue.city,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      eventType,
      guests: Number(guests),
      startDate,
      endDate,
      totalDays: pricing.totalDays,
      baseDailyRate: venue.pricePkr,
      weekendSurchargeTotal: pricing.weekendSurchargeTotal,
      baseMultiDaySubtotal: pricing.baseMultiDaySubtotal,
      discountPct: pricing.discountPct,
      discountSavedPkr: pricing.discountSavedPkr,
      addons: pricing.selectedAddons.map((a) => a.name),
      addonsTotal: pricing.addonsTotal,
      taxAmount: pricing.taxAmount,
      grandTotalPkr: pricing.grandTotal,
      effectivePerDayPkr: pricing.effectivePerDay
    });
  };

  const rules = venue.pricingRules || {
    weekendSurchargePct: 15,
    discount2DayPct: 10,
    discount3to4DayPct: 15,
    discount5PlusDayPct: 20
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="animate-modal-pop relative w-full max-w-6xl rounded-3xl bg-[#06080c] border border-white/10 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0d1219] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 shrink-0">
              {venue.category}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-white truncate">{venue.name}</h3>
            <span className="hidden sm:inline text-xs text-slate-400">• {venue.city}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT COLUMN: Calendar, Conflict Alert, Presets, Day-by-Day & Add-ons */}
          <div className="lg:col-span-7 p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-white/10">
            {/* High-Visibility Conflict Alert Banner & Smart Resolution */}
            {conflictResult.hasConflict && (
              <div className="rounded-2xl bg-rose-500/15 border border-[#f43f5e]/60 p-4 space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#f43f5e]/20 text-[#f43f5e] shrink-0">
                    <AlertOctagon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-rose-200">
                      Date Conflict Detected ({conflictResult.conflictingDates.length}{' '}
                      {conflictResult.conflictingDates.length === 1 ? 'Day' : 'Days'} Unavailable)
                    </h4>
                    <p className="text-xs text-rose-200/90 leading-relaxed">
                      Overlapping dates:{' '}
                      <strong className="text-white">
                        {conflictResult.conflictingDates.map(formatShortDate).join(', ')}
                      </strong>
                      . Reserved by{' '}
                      {conflictResult.conflictingBookings
                        .map((b) => `#${b.id} (${b.status})`)
                        .join(', ')}
                      .
                    </p>
                  </div>
                </div>

                {/* One-click Find Next Available Slot */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFindNextSlot}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10b981] hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-[#10b981]/25 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Find Next Available {pricing.valid ? pricing.totalDays : 1}-Day Slot
                  </button>
                </div>

                {/* Alternative Available Venues */}
                {alternativeVenues.length > 0 && (
                  <div className="pt-2.5 border-t border-[#f43f5e]/25 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-200/80">
                      Or Switch to an Available Venue for {formatShortDate(startDate)}–{formatShortDate(endDate)}:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {alternativeVenues.map((alt) => (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => onSwitchVenue(alt, startDate, endDate)}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#06080c]/90 hover:bg-[#10b981]/15 border border-white/10 hover:border-[#10b981]/50 text-left transition-all"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-xs font-bold text-white truncate">{alt.name}</p>
                            <p className="text-[10px] text-emerald-300">
                              {alt.city} • {formatPKR(alt.pricePkr)}/day
                            </p>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[#10b981]/20 text-emerald-300 shrink-0">
                            Switch
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interactive Venue Availability Calendar */}
            <VenueAvailabilityCalendar
              venueId={venue.id}
              bookings={bookings}
              startDate={startDate}
              endDate={endDate}
              conflictingDates={conflictResult.conflictingDates}
              onSelectRange={(s, e) => {
                setStartDate(s);
                setEndDate(e);
              }}
            />

            {/* Quick Multi-Day Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { days: 1, label: '1 Day', event: 'Single Day Event' },
                { days: 2, label: '2-Day Combo', event: '2-Day Combo (Mehndi+Barat)' },
                { days: 3, label: '3-Day Wedding', event: '3-Day Full Wedding' },
                { days: 5, label: '5-Day Corporate', event: '5-Day Corporate Summit' }
              ].map((preset) => {
                const active = pricing.valid && pricing.totalDays === preset.days;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset.days, preset.event)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left ${
                      active
                        ? 'bg-[#10b981]/20 text-emerald-200 border-[#10b981]/50'
                        : 'bg-[#0d1219] text-slate-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <span className="block font-semibold">{preset.label}</span>
                    <span className="text-[10px] text-slate-400">
                      {preset.days === 1
                        ? 'Standard'
                        : `Save ${preset.days === 2 ? rules.discount2DayPct : preset.days <= 4 ? rules.discount3to4DayPct : rules.discount5PlusDayPct}%`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Start & End Date Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  min={getTodayStr()}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value > endDate) setEndDate(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">End Date (Max 14 Days)</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                />
              </div>
            </div>

            {/* Live Day-by-Day Breakdown */}
            {pricing.valid && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Day-by-Day Rate Breakdown
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">
                    {pricing.totalDays} {pricing.totalDays === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {pricing.daysList.map((day, idx) => {
                    const isConflictDay = conflictResult.conflictingDates.includes(day.dateStr);
                    return (
                      <div
                        key={day.dateStr}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${
                          isConflictDay
                            ? 'bg-rose-500/15 border-[#f43f5e]/50'
                            : 'bg-[#0d1219] border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500">{idx + 1}.</span>
                          <span className="font-semibold text-white">{day.label}</span>
                          <span className="text-slate-400">({day.dayName})</span>
                          {isConflictDay ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f43f5e]/25 text-rose-200">
                              Booked
                            </span>
                          ) : day.isWeekend ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#d4af37]/15 text-[#d4af37]">
                              Peak +{day.surchargePct}%
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-slate-400">
                              Weekday
                            </span>
                          )}
                        </div>
                        <span className="font-semibold text-slate-200">{formatPKR(day.dayTotal)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Add-ons */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Optional Event Add-ons
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OPTIONAL_ADDONS.map((addon) => {
                  const Icon = addon.icon;
                  const active = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      type="button"
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-[#10b981]/10 border-[#10b981]/45'
                          : 'bg-[#0d1219] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#10b981] text-white' : 'bg-white/5 text-slate-400'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{addon.name}</p>
                          <p className="text-[10px] text-[#d4af37]">
                            {formatPKR(addon.pricePkr)} {addon.perDay ? '/day' : 'flat'}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Cost Summary Card & Customer Form */}
          <div className="lg:col-span-5 p-6 bg-[#0d1219]/60 space-y-5">
            {pricing.valid && (
              <div className="rounded-2xl bg-[#06080c] border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Cost Summary
                  </span>
                  <span className="text-[11px] font-medium text-emerald-300">
                    {pricing.discountTierLabel}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {pricing.weekdayCount > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Weekdays ({pricing.weekdayCount}d × {formatPKR(venue.pricePkr)})</span>
                      <span>{formatPKR(pricing.weekdaySubtotal)}</span>
                    </div>
                  )}
                  {pricing.weekendCount > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Peak Weekends ({pricing.weekendCount}d incl. +{rules.weekendSurchargePct}%)</span>
                      <span>{formatPKR(pricing.weekendBaseSubtotal + pricing.weekendSurchargeTotal)}</span>
                    </div>
                  )}

                  {pricing.discountSavedPkr > 0 && (
                    <div className="flex justify-between text-emerald-400 font-semibold py-1.5 px-2.5 rounded-lg bg-[#10b981]/10 border border-[#10b981]/25">
                      <span>Multi-Day Bundle Savings (-{pricing.discountPct}%)</span>
                      <span>-{formatPKR(pricing.discountSavedPkr)}</span>
                    </div>
                  )}

                  {pricing.addonsTotal > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Selected Add-ons ({pricing.selectedAddons.length})</span>
                      <span>{formatPKR(pricing.addonsTotal)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-400">
                    <span>Service Tax (5%)</span>
                    <span>{formatPKR(pricing.taxAmount)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-end justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Effective Per-Day</span>
                    <span className="text-xs font-semibold text-emerald-300">
                      {formatPKR(pricing.effectivePerDay)} /day
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Grand Total</span>
                    <span className="text-2xl font-bold text-[#d4af37]">
                      {formatPKR(pricing.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name / Organization</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Usman & Hira Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.pk"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Event Type</label>
                  <input
                    type="text"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Guests (Max {venue.capacity})
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={venue.capacity}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#06080c] border border-white/10 text-sm text-white focus:outline-none focus:border-[#10b981]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!pricing.valid || conflictResult.hasConflict}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#10b981] to-emerald-600 hover:from-emerald-500 hover:to-emerald-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-[#10b981]/25 transition-all"
              >
                {conflictResult.hasConflict
                  ? 'Resolve Date Conflict to Book'
                  : 'Confirm Multi-Day Booking Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ADMIN VENUE CRUD + PRICING RULES MODAL
// ============================================================================

const VenueFormModal = ({ mode, initialVenue, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: initialVenue?.name || '',
    category: initialVenue?.category || 'Wedding & Banquet',
    city: initialVenue?.city || 'Lahore',
    area: initialVenue?.area || '',
    capacity: initialVenue?.capacity || 500,
    pricePkr: initialVenue?.pricePkr || 450000,
    rating: initialVenue?.rating || 4.8,
    status: initialVenue?.status || 'Available',
    featured: initialVenue?.featured ?? true,
    imageUrl: initialVenue?.imageUrl || PRESET_IMAGES[0].url,
    amenities: initialVenue?.amenities || ['Valet Parking', 'Central AC', 'Backup Generator'],
    description: initialVenue?.description || '',
    pricingRules: {
      weekendSurchargePct: initialVenue?.pricingRules?.weekendSurchargePct ?? 15,
      discount2DayPct: initialVenue?.pricingRules?.discount2DayPct ?? 10,
      discount3to4DayPct: initialVenue?.pricingRules?.discount3to4DayPct ?? 15,
      discount5PlusDayPct: initialVenue?.pricingRules?.discount5PlusDayPct ?? 20
    }
  });

  const [error, setError] = useState('');

  const toggleAmenity = (am) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(am)
        ? prev.amenities.filter((item) => item !== am)
        : [...prev.amenities, am]
    }));
  };

  const updateRule = (key, val) => {
    setForm((prev) => ({
      ...prev,
      pricingRules: {
        ...prev.pricingRules,
        [key]: Number(val)
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.area.trim() || !form.description.trim()) {
      setError('Please complete Venue Name, Area, and Description.');
      return;
    }
    onSave({
      ...form,
      capacity: Number(form.capacity),
      pricePkr: Number(form.pricePkr),
      rating: Number(form.rating)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="animate-modal-pop w-full max-w-2xl rounded-3xl bg-[#06080c] border border-white/10 shadow-2xl my-8 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0d1219]">
          <h3 className="text-lg font-bold text-white">
            {mode === 'add' ? 'Add New Pakvenue Property' : `Edit: ${initialVenue?.name}`}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Venue Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Royal Palm Marquee"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              >
                {CITIES.filter((c) => c !== 'All Cities').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Area / Neighborhood</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="e.g., DHA Phase 8"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Capacity</label>
              <input
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Daily Rate (PKR)</label>
              <input
                type="number"
                step={10000}
                value={form.pricePkr}
                onChange={(e) => setForm({ ...form, pricePkr: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Rating</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
              >
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0d1219] border border-[#10b981]/25 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <CalendarRange className="w-4 h-4" />
              Multi-Day Pricing & Weekend Surcharge Rules
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Weekend Surcharge %</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.pricingRules.weekendSurchargePct}
                  onChange={(e) => updateRule('weekendSurchargePct', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#06080c] border border-white/10 text-sm text-amber-300"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">2-Day Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.pricingRules.discount2DayPct}
                  onChange={(e) => updateRule('discount2DayPct', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#06080c] border border-white/10 text-sm text-emerald-300"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">3–4 Day Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.pricingRules.discount3to4DayPct}
                  onChange={(e) => updateRule('discount3to4DayPct', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#06080c] border border-white/10 text-sm text-emerald-300"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">5+ Day Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={form.pricingRules.discount5PlusDayPct}
                  onChange={(e) => updateRule('discount5PlusDayPct', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#06080c] border border-white/10 text-sm text-emerald-300"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Cover Image URL</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PRESET_IMAGES.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  onClick={() => setForm({ ...form, imageUrl: preset.url })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-[#10b981]/20 text-slate-300 hover:text-emerald-300 border border-white/10"
                >
                  <ImageIcon className="w-3 h-3" />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Amenities</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_AMENITIES.map((am) => {
                const selected = form.amenities.includes(am);
                return (
                  <button
                    type="button"
                    key={am}
                    onClick={() => toggleAmenity(am)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                      selected
                        ? 'bg-[#10b981]/20 text-emerald-300 border-[#10b981]/40'
                        : 'bg-[#0d1219] text-slate-400 border-white/10 hover:text-slate-200'
                    }`}
                  >
                    {am}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d1219] border border-white/10 text-sm text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#0d1219] hover:bg-white/5 text-slate-300 text-sm font-medium border border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#10b981] to-emerald-600 hover:from-emerald-500 hover:to-emerald-500 text-white text-sm font-semibold shadow-lg shadow-[#10b981]/20"
            >
              {mode === 'add' ? 'Create Venue' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};