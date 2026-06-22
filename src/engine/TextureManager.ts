import * as THREE from 'three';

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

        // Fill with colors representing different blocks in a 4x4 grid
        const colors = [
            '#888888', // stone
            '#8B4513', // dirt
            '#228B22', // grass
            '#A0522D', // wood
            '#006400', // leaves
            '#1E90FF', // water
            '#444444', // coal ore
            '#D2B48C', // iron ore
            '#FFD700', // gold ore
            '#00FFFF', // diamond ore
            '#777777', // cobblestone
            '#D2B48C', // planks
        ];

        const tileSize = size / 4;
        for (let i = 0; i < colors.length; i++) {
            const x = (i % 4) * tileSize;
            const y = Math.floor(i / 4) * tileSize;
            ctx.fillStyle = colors[i];
            ctx.fillRect(x, y, tileSize, tileSize);

            // Add some "noise" to make it look pixelated
            for (let px = 0; px < tileSize; px += 4) {
                for (let py = 0; py < tileSize; py += 4) {
                    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
                    ctx.fillRect(x + px, y + py, 4, 4);
                }
            }
        }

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
