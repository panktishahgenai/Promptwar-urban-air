/**
 * All user-facing wording lives here, so `plan.ts` holds only decisions and numbers.
 * Translating the app means replacing this one file.
 */

import type { Action } from './types';

export function carSwitchAction(savedKgCo2PerDay: number): Action {
  return {
    title: 'Take the bus or metro, or carpool, instead of driving alone',
    impact: `Saves about ${savedKgCo2PerDay.toFixed(1)} kg of CO2 per day and takes one car's exhaust off the street.`,
  };
}

export const MASK_ACTION: Action = {
  title: 'Wear an N95 mask and pick a side street away from heavy traffic',
  impact:
    'Walking or cycling makes you breathe faster, so you inhale more smog. N95 masks filter most fine particles (PM2.5).',
};

export const EXERCISE_ACTION: Action = {
  title: 'Exercise indoors today and skip the morning park walk',
  impact:
    'Smog is usually thickest at dawn in winter. Indoor exercise avoids the highest exposure of the day.',
};

export const VENTILATION_ACTION: Action = {
  title: 'Keep windows shut, and open them for 10 minutes around 1-3 pm',
  impact:
    'Afternoon air mixes upward and is usually cleaner, so you refresh the room without letting in the worst smog.',
};

export const PURIFIER_ACTION: Action = {
  title: 'Run the purifier in the room you use most, with the door closed',
  impact: 'A purifier in one closed room can cut indoor fine particles substantially.',
};

export const NO_PURIFIER_ACTION: Action = {
  title: 'Damp-mop floors, skip incense and mosquito coils, use the kitchen exhaust',
  impact:
    'Dry sweeping lifts dust and smoke adds PM2.5. These free steps stop adding to indoor pollution.',
};

export const VULNERABLE_ACTION: Action = {
  title: 'Keep children, elders and anyone with asthma indoors; keep inhalers handy',
  impact: 'These groups are harmed at lower pollution levels than healthy adults.',
};

export const NO_BURNING_ACTION: Action = {
  title:
    'Layer clothing and use an electric heater instead of burning wood, coal or waste',
  impact: 'Open burning is a major source of winter PM2.5 in many cities.',
};

export function cleanAirHeadline(city: string): string {
  return `Air in ${city} is fine today. Normal routines are safe.`;
}

export function alertHeadline(city: string, band: string, aqi: number): string {
  return `${city} air is ${band.toLowerCase()} (AQI ${aqi}). Here is your plan for today.`;
}
