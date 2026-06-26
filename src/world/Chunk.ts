import * as THREE from 'three';
import { Block, BlockType } from './Block';
import { TextureManager } from '../engine/TextureManager';

export class Chunk {
    public static readonly SIZE = 16;
    public static readonly HEIGHT = 128;

    private data: Uint8Array;
    public mesh: THREE.Mesh | null = null;
    public position: THREE.Vector3;

    constructor(x: number, y: number, z: number) {
        this.position = new THREE.Vector3(x, y, z);
        this.data = new Uint8Array(Chunk.SIZE * Chunk.HEIGHT * Chunk.SIZE);
    }

    private getIndex(x: number, y: number, z: number): number {
        return x + (y * Chunk.SIZE) + (z * Chunk.SIZE * Chunk.HEIGHT);
    }

    public setBlock(x: number, y: number, z: number, type: BlockType) {
        if (x >= 0 && x < Chunk.SIZE && y >= 0 && y < Chunk.HEIGHT && z >= 0 && z < Chunk.SIZE) {
            this.data[this.getIndex(x, y, z)] = type;
        }
    }

    public getBlock(x: number, y: number, z: number): BlockType {
        if (x >= 0 && x < Chunk.SIZE && y >= 0 && y < Chunk.HEIGHT && z >= 0 && z < Chunk.SIZE) {
            return this.data[this.getIndex(x, y, z)];
        }
        return BlockType.AIR;
    }

    public serialize(): string {
        return btoa(String.fromCharCode(...this.data));
    }

    public deserialize(base64: string) {
        const binary = atob(base64);
        for (let i = 0; i < binary.length; i++) {
            this.data[i] = binary.charCodeAt(i);
        }
    }

    public generateMesh(textureManager: TextureManager, getGlobalBlock: (x: number, y: number, z: number) => BlockType): THREE.BufferGeometry {
        const vertices: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];

        for (let y = 0; y < Chunk.HEIGHT; y++) {
            for (let z = 0; z < Chunk.SIZE; z++) {
                for (let x = 0; x < Chunk.SIZE; x++) {
                    const block = this.getBlock(x, y, z);
                    if (block !== BlockType.AIR) {
                        this.addBlockToMesh(x, y, z, vertices, normals, uvs, indices, block, textureManager, getGlobalBlock);
                    }
                }
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);

        return geometry;
    }

    private addBlockToMesh(x: number, y: number, z: number, vertices: number[], normals: number[], uvs: number[], indices: number[], type: number, textureManager: TextureManager, getGlobalBlock: (x: number, y: number, z: number) => BlockType) {
        const faces = [
            { dir: [1, 0, 0], corners: [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0]] },
            { dir: [-1, 0, 0], corners: [[0, 1, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1]] },
            { dir: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [0, 1, 0], [1, 1, 0]] },
            { dir: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]] },
            { dir: [0, 0, 1], corners: [[0, 1, 1], [0, 0, 1], [1, 1, 1], [1, 0, 1]] },
            { dir: [0, 0, -1], corners: [[1, 1, 0], [1, 0, 0], [0, 1, 0], [0, 0, 0]] },
        ];

        for (const face of faces) {
            const nx = x + face.dir[0];
            const ny = y + face.dir[1];
            const nz = z + face.dir[2];

            let neighbor: BlockType;
            if (nx < 0 || nx >= Chunk.SIZE || ny < 0 || ny >= Chunk.HEIGHT || nz < 0 || nz >= Chunk.SIZE) {
                neighbor = getGlobalBlock(this.position.x + nx, ny, this.position.z + nz);
            } else {
                neighbor = this.getBlock(nx, ny, nz);
            }

            if (neighbor === BlockType.AIR || neighbor === BlockType.WATER && type !== BlockType.WATER) {
                const ndx = vertices.length / 3;
                for (const corner of face.corners) {
                    vertices.push(x + corner[0], y + corner[1], z + corner[2]);
                    normals.push(...face.dir);
                }
                indices.push(ndx, ndx + 2, ndx + 1, ndx + 2, ndx + 3, ndx + 1);
                uvs.push(...textureManager.getUVs(type - 1));
            }
        }
    }
}
