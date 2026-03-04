import { northCentralLgas } from './lgas-north-central';
import { northEastLgas } from './lgas-north-east';
import { northWestLgas } from './lgas-north-west';
import { southEastLgas } from './lgas-south-east';
import { southSouthLgas } from './lgas-south-south';
import { southWestLgas } from './lgas-south-west';

export const NIGERIAN_LGAS: Record<string, string[]> = {
  ...northCentralLgas,
  ...northEastLgas,
  ...northWestLgas,
  ...southEastLgas,
  ...southSouthLgas,
  ...southWestLgas,
};
