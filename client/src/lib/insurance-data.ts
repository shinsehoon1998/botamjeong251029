export const insuranceData = {
  male: {
    '20-24': { avg: 72000, median: 65000, min: 30000, max: 150000, coverage: { health: 0.62, life: 0.18, damage: 0.25, third: 0.08 } },
    '25-29': { avg: 98000, median: 85000, min: 40000, max: 200000, coverage: { health: 0.71, life: 0.32, damage: 0.35, third: 0.15 } },
    '30-34': { avg: 142000, median: 130000, min: 60000, max: 280000, coverage: { health: 0.78, life: 0.48, damage: 0.42, third: 0.22 } },
    '35-39': { avg: 185000, median: 170000, min: 80000, max: 350000, coverage: { health: 0.82, life: 0.65, damage: 0.48, third: 0.28 } },
    '40-44': { avg: 225000, median: 210000, min: 100000, max: 420000, coverage: { health: 0.85, life: 0.72, damage: 0.52, third: 0.32 } },
    '45-49': { avg: 268000, median: 250000, min: 120000, max: 500000, coverage: { health: 0.83, life: 0.78, damage: 0.55, third: 0.35 } },
    '50-54': { avg: 295000, median: 280000, min: 140000, max: 550000, coverage: { health: 0.80, life: 0.82, damage: 0.58, third: 0.38 } },
    '55-59': { avg: 312000, median: 300000, min: 150000, max: 600000, coverage: { health: 0.75, life: 0.85, damage: 0.60, third: 0.40 } },
    '60+': { avg: 285000, median: 270000, min: 130000, max: 550000, coverage: { health: 0.68, life: 0.88, damage: 0.55, third: 0.35 } }
  },
  female: {
    '20-24': { avg: 68000, median: 60000, min: 25000, max: 140000, coverage: { health: 0.68, life: 0.22, damage: 0.20, third: 0.05 } },
    '25-29': { avg: 92000, median: 80000, min: 35000, max: 180000, coverage: { health: 0.75, life: 0.38, damage: 0.28, third: 0.10 } },
    '30-34': { avg: 128000, median: 115000, min: 50000, max: 250000, coverage: { health: 0.82, life: 0.52, damage: 0.35, third: 0.15 } },
    '35-39': { avg: 165000, median: 150000, min: 70000, max: 320000, coverage: { health: 0.85, life: 0.68, damage: 0.40, third: 0.20 } },
    '40-44': { avg: 198000, median: 185000, min: 90000, max: 380000, coverage: { health: 0.87, life: 0.75, damage: 0.45, third: 0.25 } },
    '45-49': { avg: 235000, median: 220000, min: 110000, max: 450000, coverage: { health: 0.85, life: 0.80, damage: 0.48, third: 0.28 } },
    '50-54': { avg: 258000, median: 245000, min: 120000, max: 480000, coverage: { health: 0.82, life: 0.83, damage: 0.50, third: 0.30 } },
    '55-59': { avg: 275000, median: 260000, min: 130000, max: 520000, coverage: { health: 0.78, life: 0.85, damage: 0.52, third: 0.32 } },
    '60+': { avg: 252000, median: 240000, min: 110000, max: 480000, coverage: { health: 0.70, life: 0.87, damage: 0.48, third: 0.28 } }
  }
};

export const regionFactor = {
  '서울': 1.15, '경기': 1.08, '인천': 1.05, '부산': 1.02,
  '대구': 0.98, '광주': 0.96, '대전': 0.99, '울산': 1.03,
  '세종': 1.06, '강원': 0.92, '충북': 0.93, '충남': 0.95,
  '전북': 0.91, '전남': 0.90, '경북': 0.92, '경남': 0.94, '제주': 0.97
};

export function calculateAgeGroup(birthDate: string): string {
  const year = parseInt(birthDate.substring(0, 2));
  const fullYear = year > 50 ? 1900 + year : 2000 + year;
  const age = new Date().getFullYear() - fullYear;
  
  if (age < 25) return '20-24';
  if (age < 30) return '25-29';
  if (age < 35) return '30-34';
  if (age < 40) return '35-39';
  if (age < 45) return '40-44';
  if (age < 50) return '45-49';
  if (age < 55) return '50-54';
  if (age < 60) return '55-59';
  return '60+';
}

export function calculateInsuranceScore(
  premium: number,
  avgPremium: number,
  insuranceTypes: string[],
  age: number,
  income: string
): number {
  let score = 50;
  
  const premiumRatio = premium / avgPremium;
  
  // Premium scoring
  if (premiumRatio < 0.5) score -= 10;
  else if (premiumRatio < 0.8) score += 15;
  else if (premiumRatio < 1.2) score += 20;
  else if (premiumRatio < 1.5) score += 5;
  else score -= 15;
  
  // Coverage scoring
  if (insuranceTypes.includes('health')) score += 12;
  if (insuranceTypes.includes('life')) score += 10;
  if (insuranceTypes.includes('damage')) score += 8;
  if (insuranceTypes.includes('third')) score += 5;
  
  // Age-based adjustments
  if (age > 40 && insuranceTypes.includes('life')) score += 5;
  if (age < 30 && insuranceTypes.includes('health')) score += 3;
  
  return Math.min(100, Math.max(0, Math.round(score)));
}
