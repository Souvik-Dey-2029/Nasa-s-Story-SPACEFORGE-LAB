import type { SpacecraftRegistryItem } from '../types';

export const SPACECRAFT_REGISTRY: SpacecraftRegistryItem[] = [
  {
    id: 'opportunity',
    name: 'Opportunity Rover',
    subtitle: 'MER-B | Mars Exploration Rover',
    role: 'Surface Exploration',
    destination: 'Meridiani Planum, Mars',
    modelPath: '/models/opportunity.glb',
    status: 'ready',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    subtitle: 'Interstellar Probe',
    role: 'Outer Planets & Interstellar Medium',
    destination: 'Interstellar Space',
    modelPath: '/models/voyager.glb',
    status: 'ready',
  },
  {
    id: 'insight',
    name: 'InSight Lander',
    subtitle: 'Planetary Geophysics',
    role: 'Seismic & Heat-Flow Lander',
    destination: 'Elysium Planitia, Mars',
    modelPath: '/models/insight.glb',
    status: 'ready',
  },
  {
    id: 'apollo-lm',
    name: 'Apollo Lunar Module',
    subtitle: 'LM-5 Eagle',
    role: 'Crewed Lunar Landing',
    destination: 'Mare Tranquillitatis, Moon',
    modelPath: '/models/lunar-module.glb',
    status: 'ready',
  },
];
