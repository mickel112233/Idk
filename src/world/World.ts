import * as THREE from 'three';
import { Chunk } from './Chunk';
import { WorldGenerator } from './WorldGenerator';
import { voxelVertexShader, voxelFragmentShader } from '../engine/Shaders';
import { TextureManager } from '../engine/TextureManager';
import { Storage } from '../engine/Storage';

export class World {
    private chunks: Map<string, Chunk> = new Map();
    private scene: THREE.Scene;
    private material: THREE.ShaderMaterial;
    private generator: WorldGenerator;
    private textureManager: TextureManager;
    private storage: Storage;
    private worldName: string = 'default';

    constructor(scene: THREE.Scene) {
        this.storage = new Storage();
        this.scene = scene;
        this.textureManager = new TextureManager();
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uSunDirection: { value: new THREE.Vector3(50, 100, 50) },
                uTime: { value: 0 },
                uTexture: { value: this.textureManager.getAtlas() }
            },
            vertexShader: voxelVertexShader,
            fragmentShader: voxelFragmentShader
        });
        this.generator = new WorldGenerator('seed123');
    }

    private getChunkKey(x: number, z: number): string {
        return `${x},${z}`;
    }

    public setWorldName(name: string) {
        this.worldName = name;
    }

    public async generateChunk(cx: number, cz: number) {
        const key = this.getChunkKey(cx, cz);
        if (this.chunks.has(key)) return;

        const chunk = new Chunk(cx * Chunk.SIZE, 0, cz * Chunk.SIZE);

        const storageKey = `world_${this.worldName}_chunk_${key}`;
        const savedData = await this.storage.get(storageKey);

        if (savedData) {
            chunk.deserialize(savedData);
        } else {
            this.generator.generateChunkData(chunk, cx, cz);
        }

        this.updateChunkMesh(chunk, key);
        this.chunks.set(key, chunk);
    }

    private async saveChunk(key: string, chunk: Chunk) {
        const storageKey = `world_${this.worldName}_chunk_${key}`;
        await this.storage.set(storageKey, chunk.serialize());
    }

    private updateChunkMesh(chunk: Chunk, key: string) {
        if (chunk.mesh) {
            this.scene.remove(chunk.mesh);
            chunk.mesh.geometry.dispose();
        }

        const geometry = chunk.generateMesh(this.textureManager, (x, y, z) => this.getBlock(x, y, z));
        const mesh = new THREE.Mesh(geometry, this.material);
        const [cx, cz] = key.split(',').map(Number);
        mesh.position.set(cx * Chunk.SIZE, 0, cz * Chunk.SIZE);
        mesh.receiveShadow = true;
        mesh.castShadow = true;

        this.scene.add(mesh);
        chunk.mesh = mesh;
    }

    public setBlock(worldX: number, worldY: number, worldZ: number, type: number) {
        const cx = Math.floor(worldX / Chunk.SIZE);
        const cz = Math.floor(worldZ / Chunk.SIZE);
        const key = this.getChunkKey(cx, cz);
        const chunk = this.chunks.get(key);

        if (chunk) {
            const lx = ((worldX % Chunk.SIZE) + Chunk.SIZE) % Chunk.SIZE;
            const lz = ((worldZ % Chunk.SIZE) + Chunk.SIZE) % Chunk.SIZE;
            chunk.setBlock(lx, worldY, lz, type);
            this.updateChunkMesh(chunk, key);
            this.saveChunk(key, chunk);
        }
    }

    public getBlock(worldX: number, worldY: number, worldZ: number): number {
        const cx = Math.floor(worldX / Chunk.SIZE);
        const cz = Math.floor(worldZ / Chunk.SIZE);
        const key = this.getChunkKey(cx, cz);
        const chunk = this.chunks.get(key);

        if (chunk) {
            const lx = ((worldX % Chunk.SIZE) + Chunk.SIZE) % Chunk.SIZE;
            const lz = ((worldZ % Chunk.SIZE) + Chunk.SIZE) % Chunk.SIZE;
            return chunk.getBlock(lx, worldY, lz);
        }
        return 0;
    }

    public update(delta: number, playerPosition: THREE.Vector3) {
        this.material.uniforms.uTime.value += delta;

        const px = Math.floor(playerPosition.x / Chunk.SIZE);
        const pz = Math.floor(playerPosition.z / Chunk.SIZE);
        const viewDistance = 4;

        for (let x = -viewDistance; x <= viewDistance; x++) {
            for (let z = -viewDistance; z <= viewDistance; z++) {
                this.generateChunk(px + x, pz + z);
            }
        }

        // Unload far chunks
        for (const [key, chunk] of this.chunks) {
            const [cx, cz] = key.split(',').map(Number);
            if (Math.abs(cx - px) > viewDistance + 1 || Math.abs(cz - pz) > viewDistance + 1) {
                if (chunk.mesh) {
                    this.scene.remove(chunk.mesh);
                    chunk.mesh.geometry.dispose();
                }
                this.chunks.delete(key);
            }
        }
    }

    public getScene() {
        return this.scene;
    }
}
