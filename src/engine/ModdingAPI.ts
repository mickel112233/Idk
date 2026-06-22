import { World } from '../world/World';
import { BlockType } from '../world/Block';

export interface Mod {
    name: string;
    onInit: (api: ModdingAPI) => void;
}

export class ModdingAPI {
    private world: World;
    private customBlocks: Map<number, any> = new Map();

    constructor(world: World) {
        this.world = world;
    }

    public registerBlock(id: number, data: any) {
        this.customBlocks.set(id, data);
        console.log(`Registered custom block: ${id}`);
    }

    public setBlock(x: number, y: number, z: number, type: number) {
        this.world.setBlock(x, y, z, type);
    }

    public getBlock(x: number, y: number, z: number) {
        return this.world.getBlock(x, y, z);
    }

    public loadMod(mod: Mod) {
        try {
            mod.onInit(this);
            console.log(`Successfully loaded mod: ${mod.name}`);
        } catch (e) {
            console.error(`Failed to load mod ${mod.name}:`, e);
        }
    }
}
