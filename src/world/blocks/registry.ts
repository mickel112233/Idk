import { config as dirt } from './dirt/config';
import { config as grass } from './grass/config';
import { config as stone } from './stone/config';
import { config as wood } from './wood/config';
import { config as leaves } from './leaves/config';
import { config as water } from './water/config';
import { config as coal } from './coal_ore/config';
import { config as iron } from './iron_ore/config';
import { config as gold } from './gold_ore/config';
import { config as diamond } from './diamond_ore/config';
import { config as cobble } from './cobblestone/config';
import { config as planks } from './planks/config';
import { config as glass } from './glass/config';
import { config as sand } from './sand/config';
import { config as gravel } from './gravel/config';
import { config as bedrock } from './bedrock/config';

export const BlockRegistry = [
    dirt, grass, stone, wood, leaves, water,
    coal, iron, gold, diamond, cobble, planks,
    glass, sand, gravel, bedrock
];
