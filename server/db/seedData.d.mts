import type { Property } from '../../src/types/index';

export type SeedPropertyRecord = Omit<Property, 'listedDate'> & {
  listedDate?: string;
};

export declare const seedDemoProperties: SeedPropertyRecord[];
