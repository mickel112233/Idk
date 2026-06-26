import * as THREE from 'three';
import { World } from '../world/World';
import { Player } from '../player/Player';

export enum EntityType {
    PASSIVE,
    HOSTILE
}

export class Entity {
    public mesh: THREE.Group;
    protected position: THREE.Vector3;
    protected velocity: THREE.Vector3 = new THREE.Vector3();
    protected type: EntityType;
    protected world: World;
    protected speed: number;

    constructor(world: World, type: EntityType, position: THREE.Vector3) {
        this.world = world;
        this.type = type;
        this.position = position;
        this.mesh = new THREE.Group();
        this.speed = type === EntityType.PASSIVE ? 1.0 : 3.0;

        this.createMesh();
        this.mesh.position.copy(position);
    }

    private createMesh() {
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.2, 0.8),
            new THREE.MeshStandardMaterial({ color: this.type === EntityType.PASSIVE ? 0xffffff : 0xff0000 })
        );
        body.position.y = 0.6;
        body.castShadow = true;
        this.mesh.add(body);

        // Simple head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.5, 0.5),
            new THREE.MeshStandardMaterial({ color: this.type === EntityType.PASSIVE ? 0xcccccc : 0xaa0000 })
        );
        head.position.y = 1.35;
        this.mesh.add(head);
    }

    private lastAttackTime: number = 0;

    public update(delta: number, playerPos: THREE.Vector3, player?: Player) {
        if (this.type === EntityType.PASSIVE) {
            // Wander randomly
            if (Math.random() < 0.01) {
                this.velocity.x = (Math.random() - 0.5) * 2;
                this.velocity.z = (Math.random() - 0.5) * 2;
            }
        } else {
            // Chase player
            const dist = this.mesh.position.distanceTo(playerPos);
            if (dist < 10) {
                const dir = new THREE.Vector3().subVectors(playerPos, this.mesh.position).normalize();
                this.velocity.x = dir.x;
                this.velocity.z = dir.z;

                // Attack player
                if (dist < 1.5 && player && Date.now() - this.lastAttackTime > 1000) {
                    player.takeDamage(2);
                    this.lastAttackTime = Date.now();
                }
            } else {
                this.velocity.set(0, 0, 0);
            }
        }

        const nextPos = this.mesh.position.clone().add(this.velocity.clone().multiplyScalar(this.speed * delta));

        // Simple collision
        if (this.world.getBlock(Math.floor(nextPos.x), Math.floor(nextPos.y), Math.floor(nextPos.z)) === 0) {
            this.mesh.position.copy(nextPos);
        } else {
            this.velocity.set(0, 0, 0);
        }

        // Snap to ground
        const groundY = this.findGround(this.mesh.position.x, this.mesh.position.z);
        this.mesh.position.y = groundY;
    }

    private findGround(x: number, z: number): number {
        for (let y = 60; y > 0; y--) {
            if (this.world.getBlock(Math.floor(x), y, Math.floor(z)) !== 0) {
                return y + 1;
            }
        }
        return 0;
    }
}

export class EntityManager {
    private entities: Entity[] = [];
    private world: World;
    private scene: THREE.Scene;

    constructor(world: World, scene: THREE.Scene) {
        this.world = world;
        this.scene = scene;
    }

    public spawnEntity(type: EntityType, position: THREE.Vector3) {
        const entity = new Entity(this.world, type, position);
        this.entities.push(entity);
        this.scene.add(entity.mesh);
    }

    public update(delta: number, playerPos: THREE.Vector3, player?: Player) {
        this.entities.forEach(entity => entity.update(delta, playerPos, player));
    }
}
