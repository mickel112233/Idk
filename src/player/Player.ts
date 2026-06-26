import * as THREE from 'three';
import { World } from '../world/World';
import { BlockType } from '../world/Block';

export class Player {
    private camera: THREE.PerspectiveCamera;
    private world: World;
    private raycaster: THREE.Raycaster = new THREE.Raycaster();
    private velocity: THREE.Vector3 = new THREE.Vector3();
    private direction: THREE.Vector3 = new THREE.Vector3();
    private speed: number = 5.0;
    private jumpForce: number = 5.0;
    private gravity: number = 15.0;
    private canJump: boolean = false;

    private health: number = 20;
    private hunger: number = 20;
    private hungerTimer: number = 0;

    private moveForward: boolean = false;
    private moveBackward: boolean = false;
    private moveLeft: boolean = false;
    private moveRight: boolean = false;

    private selectedBlock: number = 1; // Default to Dirt
    private joystickInput: { x: number, y: number } = { x: 0, y: 0 };

    constructor(camera: THREE.PerspectiveCamera, world: World) {
        this.camera = camera;
        this.world = world;
        this.camera.position.set(0, 45, 0); // Start above terrain

        this.setupControls();
    }

    private setupControls() {
        document.addEventListener('mousedown', (event) => {
            if (document.pointerLockElement !== document.body) return;

            this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
            const intersects = this.raycaster.intersectObjects(this.world.getScene().children);

            if (intersects.length > 0) {
                const intersect = intersects[0];
                const voxel = new THREE.Vector3().copy(intersect.point).add(intersect.face!.normal.multiplyScalar(event.button === 0 ? -0.5 : 0.5)).floor();

                if (event.button === 0) { // Left click: Break
                    this.world.setBlock(voxel.x, voxel.y, voxel.z, BlockType.AIR);
                } else if (event.button === 2) { // Right click: Place
                    this.world.setBlock(voxel.x, voxel.y, voxel.z, this.selectedBlock);
                }
            }
        });

        const onKeyDown = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW': this.moveForward = true; break;
                case 'ArrowLeft':
                case 'KeyA': this.moveLeft = true; break;
                case 'ArrowDown':
                case 'KeyS': this.moveBackward = true; break;
                case 'ArrowRight':
                case 'KeyD': this.moveRight = true; break;
                case 'Space': if (this.canJump) this.velocity.y += this.jumpForce; break;
            }
        };

        const onKeyUp = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW': this.moveForward = false; break;
                case 'ArrowLeft':
                case 'KeyA': this.moveLeft = false; break;
                case 'ArrowDown':
                case 'KeyS': this.moveBackward = false; break;
                case 'ArrowRight':
                case 'KeyD': this.moveRight = false; break;
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);

        // Mouse look
        document.addEventListener('click', () => {
            document.body.requestPointerLock();
        });

        document.addEventListener('mousemove', (event) => {
            if (document.pointerLockElement === document.body) {
                this.camera.rotation.y -= event.movementX * 0.002;
                this.camera.rotation.x -= event.movementY * 0.002;
                this.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.camera.rotation.x));
            }
        });
    }

    public setSelectedBlock(type: number) {
        this.selectedBlock = type;
    }

    public getPosition(): THREE.Vector3 {
        return this.camera.position;
    }

    public setJoystickInput(x: number, y: number) {
        this.joystickInput = { x, y };
    }

    public takeDamage(amount: number) {
        this.health = Math.max(0, this.health - amount);
    }

    public update(delta: number) {
        if (document.pointerLockElement !== document.body && !('ontouchstart' in window)) return;

        // Survival mechanics
        this.hungerTimer += delta;
        if (this.hungerTimer > 30) { // Lose 1 hunger every 30 seconds
            this.hunger = Math.max(0, this.hunger - 1);
            this.hungerTimer = 0;
            if (this.hunger === 0) {
                this.takeDamage(1);
            }
        }

        this.velocity.x -= this.velocity.x * 10.0 * delta;
        this.velocity.z -= this.velocity.z * 10.0 * delta;
        this.velocity.y -= this.gravity * delta;

        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize();

        if (this.moveForward || this.moveBackward) this.velocity.z -= this.direction.z * this.speed * 10.0 * delta;
        if (this.moveLeft || this.moveRight) this.velocity.x -= this.direction.x * this.speed * 10.0 * delta;

        // Joystick movement
        if (this.joystickInput.x !== 0 || this.joystickInput.y !== 0) {
            this.velocity.x -= this.joystickInput.x * this.speed * 10.0 * delta;
            this.velocity.z -= -this.joystickInput.y * this.speed * 10.0 * delta;
        }

        // Apply movement with simple AABB collision detection
        this.applyMovement(delta);
    }

    private applyMovement(delta: number) {
        const nextPos = this.camera.position.clone();

        // Vertical movement
        nextPos.y += this.velocity.y * delta;
        if (this.checkCollision(nextPos)) {
            if (this.velocity.y < 0) this.canJump = true;
            this.velocity.y = 0;
            nextPos.y = this.camera.position.y;
        } else {
            this.canJump = false;
        }

        // Horizontal movement (X)
        const moveX = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 0).multiplyScalar(-this.velocity.x * delta);
        nextPos.x += moveX.x;
        nextPos.z += moveX.z;
        if (this.checkCollision(nextPos)) {
            nextPos.x -= moveX.x;
            nextPos.z -= moveX.z;
        }

        // Horizontal movement (Z)
        const moveZ = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 0).cross(new THREE.Vector3(0, 1, 0)).multiplyScalar(this.velocity.z * delta);
        nextPos.x += moveZ.x;
        nextPos.z += moveZ.z;
        if (this.checkCollision(nextPos)) {
            nextPos.x -= moveZ.x;
            nextPos.z -= moveZ.z;
        }

        this.camera.position.copy(nextPos);
    }

    private checkCollision(pos: THREE.Vector3): boolean {
        // Simple 0.6x1.8x0.6 player bounding box
        const playerSize = { w: 0.6, h: 1.8, d: 0.6 };
        for (let x = -playerSize.w / 2; x <= playerSize.w / 2; x += playerSize.w) {
            for (let y = 0; y <= playerSize.h; y += playerSize.h / 2) {
                for (let z = -playerSize.d / 2; z <= playerSize.d / 2; z += playerSize.d) {
                    const checkPos = pos.clone().add(new THREE.Vector3(x, y, z));
                    if (this.world.getBlock(Math.floor(checkPos.x), Math.floor(checkPos.y), Math.floor(checkPos.z)) !== 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
}
