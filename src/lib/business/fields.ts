export const TEXT_FIELDS = ['industry','description','target_audience','geographic_market','positioning','challenges','objectives','priorities','products','competitors','channels'] as const;
export const label = (k: string) => (k[0]!.toUpperCase() + k.slice(1)).replace(/_/g, ' ');
