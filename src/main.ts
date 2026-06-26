import { Engine } from './engine/Engine';
import { World } from './world/World';
import { Player } from './player/Player';
import { MultiplayerClient } from './engine/MultiplayerClient';
import { ModdingAPI } from './engine/ModdingAPI';
import { UI } from './ui/UI';
import { EntityManager, EntityType } from './engine/EntityManager';
import * as THREE from 'three';

const engine = new Engine();
const world = new World(engine.getScene());
const player = new Player(engine.getCamera(), world);
const multiplayer = new MultiplayerClient(world);
const moddingAPI = new ModdingAPI(world);
const ui = new UI();

ui.createMainMenu((worldName) => {
    world.setWorldName(worldName);
    const entityManager = new EntityManager(world, engine.getScene());

    // Spawn some mobs
    entityManager.spawnEntity(EntityType.PASSIVE, new THREE.Vector3(5, 40, 5));
    entityManager.spawnEntity(EntityType.HOSTILE, new THREE.Vector3(-5, 40, -5));

    ui.showMessage(`Welcome to ClawCraft: ${worldName}!`);
    ui.setOnJoystickMove((x, y) => {
        player.setJoystickInput(x, y);
    });

    ui.setOnBlockSelect((type) => {
        player.setSelectedBlock(type);
    });

    // Generate starting chunks
    for (let x = -2; x <= 2; x++) {
        for (let z = -2; z <= 2; z++) {
            world.generateChunk(x, z);
        }
    }

    engine.start((delta) => {
        player.update(delta);
        world.update(delta, player.getPosition());
        entityManager.update(delta, engine.getCamera().position, player);

        const stats = player.getStats();
        ui.updateStats(stats.health, stats.hunger);

        multiplayer.sendPlayerMove(engine.getCamera().position.x, engine.getCamera().position.y, engine.getCamera().position.z);
    });
});

console.log("Minecraft Clone Initialized");
