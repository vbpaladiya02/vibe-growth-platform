import { Campaign } from '../types/campaign.types';

// In-memory data store
let campaigns: Campaign[] = [];

// Helper function to generate date strings
const generateDateRange = (daysAgo: number): string[] => {
  const dates: string[] = [];
  const today = new Date('2025-10-14'); // Using current date as reference

  for (let i = daysAgo; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }

  return dates;
};

// Seed data with realistic campaign performance
const seedData: Campaign[] = [
  {
    id: 'cmp_001',
    name: 'App Install – India',
    status: 'active',
    channel: 'meta',
    createdAt: '2025-09-15T00:00:00Z',
    stats: generateDateRange(30).map((date) => ({
      date,
      impressions: 120000 + Math.floor(Math.random() * 20000),
      clicks: 2400 + Math.floor(Math.random() * 400),
      conversions: 180 + Math.floor(Math.random() * 40),
      spend: 450.25 + Math.random() * 100,
    })),
  },
  {
    id: 'cmp_002',
    name: 'Brand Awareness – USA',
    status: 'active',
    channel: 'google',
    createdAt: '2025-08-20T00:00:00Z',
    stats: generateDateRange(45).map((date) => ({
      date,
      impressions: 250000 + Math.floor(Math.random() * 30000),
      clicks: 5000 + Math.floor(Math.random() * 800),
      conversions: 400 + Math.floor(Math.random() * 60),
      spend: 850.5 + Math.random() * 150,
    })),
  },
  {
    id: 'cmp_003',
    name: 'Product Launch – UK',
    status: 'paused',
    channel: 'x',
    createdAt: '2025-07-10T00:00:00Z',
    stats: generateDateRange(60).slice(0, 30).map((date) => ({
      date,
      impressions: 80000 + Math.floor(Math.random() * 15000),
      clicks: 1600 + Math.floor(Math.random() * 300),
      conversions: 120 + Math.floor(Math.random() * 25),
      spend: 320.75 + Math.random() * 80,
    })),
  },
  {
    id: 'cmp_004',
    name: 'Lead Generation – Canada',
    status: 'active',
    channel: 'linkedin',
    createdAt: '2025-09-01T00:00:00Z',
    stats: generateDateRange(30).map((date) => ({
      date,
      impressions: 45000 + Math.floor(Math.random() * 10000),
      clicks: 900 + Math.floor(Math.random() * 150),
      conversions: 90 + Math.floor(Math.random() * 20),
      spend: 180.0 + Math.random() * 50,
    })),
  },
  {
    id: 'cmp_005',
    name: 'Holiday Sale – Global',
    status: 'active',
    channel: 'meta',
    createdAt: '2025-10-01T00:00:00Z',
    stats: generateDateRange(14).map((date) => ({
      date,
      impressions: 300000 + Math.floor(Math.random() * 50000),
      clicks: 9000 + Math.floor(Math.random() * 1500),
      conversions: 720 + Math.floor(Math.random() * 100),
      spend: 1200.0 + Math.random() * 200,
    })),
  },
  {
    id: 'cmp_006',
    name: 'Retargeting – Europe',
    status: 'paused',
    channel: 'google',
    createdAt: '2025-08-15T00:00:00Z',
    stats: generateDateRange(50).slice(0, 25).map((date) => ({
      date,
      impressions: 60000 + Math.floor(Math.random() * 10000),
      clicks: 1200 + Math.floor(Math.random() * 200),
      conversions: 60 + Math.floor(Math.random() * 15),
      spend: 240.0 + Math.random() * 60,
    })),
  },
  {
    id: 'cmp_007',
    name: 'Video Views – Asia',
    status: 'active',
    channel: 'x',
    createdAt: '2025-09-20T00:00:00Z',
    stats: generateDateRange(25).map((date) => ({
      date,
      impressions: 180000 + Math.floor(Math.random() * 25000),
      clicks: 3600 + Math.floor(Math.random() * 500),
      conversions: 270 + Math.floor(Math.random() * 45),
      spend: 540.0 + Math.random() * 120,
    })),
  },
  {
    id: 'cmp_008',
    name: 'B2B Lead Gen – Australia',
    status: 'active',
    channel: 'linkedin',
    createdAt: '2025-09-10T00:00:00Z',
    stats: generateDateRange(35).map((date) => ({
      date,
      impressions: 35000 + Math.floor(Math.random() * 8000),
      clicks: 700 + Math.floor(Math.random() * 120),
      conversions: 105 + Math.floor(Math.random() * 25),
      spend: 210.0 + Math.random() * 55,
    })),
  },
];

// Initialize the store
export const initializeCampaignStore = () => {
  campaigns = [...seedData];
};

// CRUD operations
export const getAllCampaigns = (): Campaign[] => {
  return [...campaigns];
};

export const getCampaignById = (id: string): Campaign | undefined => {
  return campaigns.find((c) => c.id === id);
};

export const addDailyStats = (campaignId: string, stats: Campaign['stats'][0]): boolean => {
  const campaign = campaigns.find((c) => c.id === campaignId);
  if (!campaign) return false;

  // Check if stats for this date already exist
  const existingIndex = campaign.stats.findIndex((s) => s.date === stats.date);
  if (existingIndex >= 0) {
    campaign.stats[existingIndex] = stats;
  } else {
    campaign.stats.push(stats);
    campaign.stats.sort((a, b) => a.date.localeCompare(b.date));
  }

  return true;
};

// Initialize on import
initializeCampaignStore();
