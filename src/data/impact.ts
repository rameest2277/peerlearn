import type { WeeklyStat } from './types';

export const weeklyStats: WeeklyStat[] = [
  { week: 'Week 1', booksListed: 42, co2Saved: 84, moneySaved: 16800 },
  { week: 'Week 2', booksListed: 58, co2Saved: 116, moneySaved: 23200 },
  { week: 'Week 3', booksListed: 71, co2Saved: 142, moneySaved: 28400 },
  { week: 'Week 4', booksListed: 65, co2Saved: 130, moneySaved: 26000 },
  { week: 'Week 5', booksListed: 83, co2Saved: 166, moneySaved: 33200 },
  { week: 'Week 6', booksListed: 90, co2Saved: 180, moneySaved: 36000 },
  { week: 'Week 7', booksListed: 78, co2Saved: 156, moneySaved: 31200 },
  { week: 'Week 8', booksListed: 95, co2Saved: 190, moneySaved: 38000 },
];

export const impactTotals = {
  booksListed: 582,
  co2Saved: 1164,
  moneySaved: 232800,
  circulationRate: '5-7x',
};
