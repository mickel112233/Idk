import * as THREE from 'three';
import { Chunk } from './Chunk';
import { WorldGenerator } from './WorldGenerator';
import { voxelVertexShader, voxelFragmentShader } from '../engine/Shaders';
import { TextureManager } from '../engine/TextureManager';

export class World {
    private chunks: Map<string, Chunk> = new Map();
    private scene: THREE.Scene;
    private material: THREE.ShaderMaterial;
    private generator: WorldGenerator;
    private textureManager: TextureManager;

    constructor(scene: THREE.Scene) {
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

    public generateChunk(cx: number, cz: number) {
        const key = this.getChunkKey(cx, cz);
        if (this.chunks.has(key)) return;

        const chunk = new Chunk(cx * Chunk.SIZE, 0, cz * Chunk.SIZE);

        const savedData = localStorage.getItem(`chunk_${key}`);
        if (savedData) {
            chunk.deserialize(savedData);
        } else {
            this.generator.generateChunkData(chunk, cx, cz);
        }

        this.updateChunkMesh(chunk, key);
        this.chunks.set(key, chunk);
    }

    private saveChunk(key: string, chunk: Chunk) {
        localStorage.setItem(`chunk_${key}`, chunk.serialize());
    }

    private updateChunkMesh(chunk: Chunk, key: string) {
        if (chunk.mesh) {
            this.scene.remove(chunk.mesh);
            chunk.mesh.geometry.dispose();
        }

        const geometry = chunk.generateMesh(this.textureManager);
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

    public update(delta: number) {
        this.material.uniforms.uTime.value += delta;
        // Here we will handle chunk loading/unloading based on player position
    }

    public getScene() {
        return this.scene;
    }
}
