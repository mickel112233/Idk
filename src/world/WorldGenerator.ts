import { createNoise2D, createNoise3D } from 'simplex-noise';
import { Chunk } from './Chunk';
import { BlockType } from './Block';

export class WorldGenerator {
    private noise2D: (x: number, y: number) => number;
    private noise3D: (x: number, y: number, z: number) => number;
    private seed: string;

    constructor(seed: string = 'default') {
        this.seed = seed;
        const rng = this.random(seed);
        this.noise2D = createNoise2D(rng);
        this.noise3D = createNoise3D(rng);
    }

    private random(seed: string) {
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        }
        return () => {
            hash = (hash * 16807) % 2147483647;
            return (hash - 1) / 2147483646;
        };
    }

    public generateChunkData(chunk: Chunk, cx: number, cz: number) {
        for (let x = 0; x < Chunk.SIZE; x++) {
            for (let z = 0; z < Chunk.SIZE; z++) {
                const worldX = cx * Chunk.SIZE + x;
                const worldZ = cz * Chunk.SIZE + z;

                const heightNoise = (this.noise2D(worldX / 100, worldZ / 100) + 1) * 0.5;
                const detailNoise = (this.noise2D(worldX / 20, worldZ / 20) + 1) * 0.5;
                const height = Math.floor(heightNoise * 20 + detailNoise * 5) + 30;

                for (let y = 0; y < Chunk.HEIGHT; y++) {
                    const worldY = y;

                    if (y === 0) {
                        chunk.setBlock(x, y, z, BlockType.BEDROCK);
                        continue;
                    }

                    // Cave generation using 3D noise
                    const caveNoise = (this.noise3D(worldX / 15, worldY / 15, worldZ / 15) + 1) * 0.5;
                    const isCave = caveNoise > 0.7 && y < height - 5;

                    if (isCave) {
                        chunk.setBlock(x, y, z, BlockType.AIR);
                        continue;
                    }

                    if (y < height - 5) {
                        // Gravel and Sand pockets
                        const materialNoise = (this.noise3D(worldX / 10, worldY / 10, worldZ / 10) + 1) * 0.5;
                        if (materialNoise > 0.8) {
                            chunk.setBlock(x, y, z, BlockType.GRAVEL);
                            continue;
                        }

                        // Ore generation
                        const oreNoise = Math.random();
                        if (oreNoise < 0.01) {
                            if (y < 15) chunk.setBlock(x, y, z, BlockType.DIAMOND_ORE);
                            else if (y < 25) chunk.setBlock(x, y, z, BlockType.GOLD_ORE);
                            else if (y < 40) chunk.setBlock(x, y, z, BlockType.IRON_ORE);
                            else chunk.setBlock(x, y, z, BlockType.COAL_ORE);
                        } else {
                            chunk.setBlock(x, y, z, BlockType.STONE);
                        }
                    } else if (y < height - 1) {
                        chunk.setBlock(x, y, z, BlockType.DIRT);
                    } else if (y === height - 1) {
                        chunk.setBlock(x, y, z, BlockType.GRASS);
                        // Random trees
                        if (Math.random() < 0.01) {
                            this.generateTree(chunk, x, y + 1, z);
                        }
                    } else if (y < 25) {
                        chunk.setBlock(x, y, z, BlockType.WATER);
                    } else {
                        // Don't overwrite if already set by tree
                        if (chunk.getBlock(x, y, z) === BlockType.AIR) {
                            chunk.setBlock(x, y, z, BlockType.AIR);
                        }
                    }
                }
            }
        }
    }

    private generateTree(chunk: Chunk, x: number, y: number, z: number) {
        const trunkHeight = 4 + Math.floor(Math.random() * 2);
        for (let i = 0; i < trunkHeight; i++) {
            if (y + i < Chunk.HEIGHT) chunk.setBlock(x, y + i, z, BlockType.WOOD);
        }

        // Leaves
        for (let lx = -2; lx <= 2; lx++) {
            for (let ly = -2; ly <= 2; ly++) {
                for (let lz = -2; lz <= 2; lz++) {
                    const dist = Math.sqrt(lx*lx + ly*ly + lz*lz);
                    if (dist < 2.5) {
                        const leafX = x + lx;
                        const leafY = y + trunkHeight + ly - 1;
                        const leafZ = z + lz;
                        if (leafX >= 0 && leafX < Chunk.SIZE && leafZ >= 0 && leafZ < Chunk.SIZE && leafY < Chunk.HEIGHT) {
                            if (chunk.getBlock(leafX, leafY, leafZ) === BlockType.AIR) {
                                chunk.setBlock(leafX, leafY, leafZ, BlockType.LEAVES);
                            }
                        }
                    }
                }
            }
        }
    }
}
