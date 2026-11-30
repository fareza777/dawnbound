import { ES_UI } from './ui';
import { ES_GEAR } from './gear';
import { ES_WORLD } from './world';
import { ES_EVENTS } from './events';
import { ES_STORY } from './story';

export const ES_STRINGS: Record<string, string> = {
  ...ES_UI,
  ...ES_GEAR,
  ...ES_WORLD,
  ...ES_EVENTS,
  ...ES_STORY,
};
