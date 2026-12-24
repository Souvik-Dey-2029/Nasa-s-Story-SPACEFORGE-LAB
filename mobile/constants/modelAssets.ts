// Static require map so Metro bundles all .glb assets for Expo Go and standalone APKs.
export const MODEL_ASSETS: Record<string, number> = {
  'apollo-soyuz.glb': require('../assets/models/apollo-soyuz.glb'),
  'aqua.glb': require('../assets/models/aqua.glb'),
  'dsn-70m-dish.glb': require('../assets/models/dsn-70m-dish.glb'),
  'insight.glb': require('../assets/models/insight.glb'),
  'iss.glb': require('../assets/models/iss.glb'),
  'kepler.glb': require('../assets/models/kepler.glb'),
  'lunar-module.glb': require('../assets/models/lunar-module.glb'),
  'opportunity.glb': require('../assets/models/opportunity.glb'),
  'pathfinder_airbags.glb': require('../assets/models/pathfinder_airbags.glb'),
  'spirit.glb': require('../assets/models/spirit.glb'),
  'voyager.glb': require('../assets/models/voyager.glb'),
};

export function getModelAssetModule(modelFile?: string): number | null {
  if (!modelFile) return null;
  const normalized = modelFile.replace(/^\/?(models\/)?/, '');
  return MODEL_ASSETS[normalized] ?? null;
}
