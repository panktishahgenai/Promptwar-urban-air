/** English wording. Add a language by copying this file and translating every value. */

import type { Strings } from '../types';

export const EN: Strings = {
  bands: {
    good: 'Good',
    satisfactory: 'Satisfactory',
    moderate: 'Moderate',
    poor: 'Poor',
    veryPoor: 'Very poor',
    severe: 'Severe',
  },
  actions: {
    switchCar: {
      title: 'Take the bus or metro, or carpool, instead of driving alone',
      impact: (kg) =>
        `Saves about ${kg.toFixed(1)} kg of CO2 per day and takes one car's exhaust off the street.`,
    },
    mask: {
      title: 'Wear an N95 mask and pick a side street away from heavy traffic',
      impact:
        'Walking or cycling makes you breathe faster, so you inhale more smog. N95 masks filter most fine particles (PM2.5).',
    },
    exercise: {
      title: 'Exercise indoors today and skip the morning park walk',
      impact:
        'Smog is usually thickest at dawn in winter. Indoor exercise avoids the highest exposure of the day.',
    },
    ventilate: {
      title: 'Keep windows shut, and open them for 10 minutes around 1-3 pm',
      impact:
        'Afternoon air mixes upward and is usually cleaner, so you refresh the room without letting in the worst smog.',
    },
    purifier: {
      title: 'Run the purifier in the room you use most, with the door closed',
      impact:
        'A purifier in one closed room can cut indoor fine particles substantially.',
    },
    noPurifier: {
      title: 'Damp-mop floors, skip incense and mosquito coils, use the kitchen exhaust',
      impact:
        'Dry sweeping lifts dust and smoke adds PM2.5. These free steps stop adding to indoor pollution.',
    },
    vulnerable: {
      title: 'Keep children, elders and anyone with asthma indoors; keep inhalers handy',
      impact: 'These groups are harmed at lower pollution levels than healthy adults.',
    },
    noBurning: {
      title:
        'Layer clothing and use an electric heater instead of burning wood, coal or waste',
      impact: 'Open burning is a major source of winter PM2.5 in many cities.',
    },
  },
  allClear: (city) => `Air in ${city} is fine today. Normal routines are safe.`,
  alert: (city, band, aqi) =>
    `${city} air is ${band.toLowerCase()} (AQI ${String(aqi)}). Here is your plan for today.`,
  errors: {
    shape: 'Request must be an object.',
    city: 'Enter a city of 1 to 4 words, using letters, spaces, hyphens or apostrophes.',
    aqi: 'AQI must be a whole number from 0 to 500.',
    commute: 'Choose a valid commute.',
  },
  ui: {
    title: 'Clean Air Home',
    intro:
      "Tell us about today's air. Get a low-emission plan and see why each step helps.",
    skip: 'Skip to content',
    city: 'City',
    aqi: "Today's AQI (0-500)",
    commute: 'How do you usually travel?',
    car: 'Car',
    bike: 'Bike or scooter',
    transit: 'Bus or metro',
    walk: 'Walk',
    vulnerable: 'Children, elders or asthma at home',
    purifier: 'We have an air purifier',
    submit: 'Get my plan',
  },
  aiLanguage: 'English',
};
