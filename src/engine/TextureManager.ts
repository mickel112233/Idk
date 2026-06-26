import * as THREE from 'three';
import { BlockRegistry } from '../world/blocks/registry';

export class TextureManager {
    private textureLoader: THREE.TextureLoader = new THREE.TextureLoader();
    private atlas: THREE.Texture | null = null;

    constructor() {
        this.generateProceduralAtlas();
    }

    private generateProceduralAtlas() {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;

        const tileSize = size / 4;
        BlockRegistry.forEach((block, i) => {
            const x = (i % 4) * tileSize;
            const y = Math.floor(i / 4) * tileSize;
            ctx.fillStyle = block.color;
            ctx.fillRect(x, y, tileSize, tileSize);

            for (let px = 0; px < tileSize; px += 4) {
                for (let py = 0; py < tileSize; py += 4) {
                    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
                    ctx.fillRect(x + px, y + py, 4, 4);
                }
            }
        });

        this.atlas = new THREE.CanvasTexture(canvas);
        this.atlas.magFilter = THREE.NearestFilter;
        this.atlas.minFilter = THREE.NearestFilter;
    }

    public getAtlas() {
        return this.atlas;
    }

    public getUVs(type: number) {
        const tileSize = 0.25;
        const x = (type % 4) * tileSize;
        const y = 1.0 - (Math.floor(type / 4) + 1) * tileSize;
        return [
            x, y + tileSize,
            x + tileSize, y + tileSize,
            x, y,
            x + tileSize, y
        ];
    }
}
