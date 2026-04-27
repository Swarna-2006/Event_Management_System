
// Budget categories
export const BUDGET_CATEGORIES = [
  'kits',
  'communication',
  'accessories',
  'mementos',
  'refreshments',
  'others'
] as const;

export type BudgetCategory = typeof BUDGET_CATEGORIES[number];

// Sponsor types
export const SPONSOR_TYPES = [
  'cash',
  'goodies',
  'both'
] as const;

export type SponsorType = typeof SPONSOR_TYPES[number];

// Event types
export const EVENT_TYPES = [
  'technical',
  'cultural',
  'sports',
  'workshop',
  'seminar',
  'conference'
] as const;

export type EventType = typeof EVENT_TYPES[number];

// Event categories
export const EVENT_CATEGORIES = [
  'internal',
  'external',
  'inter-college',
  'national',
  'international'
] as const;

export type EventCategory = typeof EVENT_CATEGORIES[number];

// Event statuses
export const EVENT_STATUSES = [
  'upcoming',
  'ongoing',
  'completed',
  'cancelled'
] as const;

export type EventStatus = typeof EVENT_STATUSES[number];
