import { io, Socket } from 'socket.io-client';
import { World } from '../world/World';

export class MultiplayerClient {
    private socket: Socket | null = null;
    private world: World;

    constructor(world: World) {
        this.world = world;
    }

    public connect(ip: string) {
        if (ip.includes(':') && !ip.includes('http')) {
            // Placeholder for Minecraft Protocol translation warning
            alert("Warning: Connecting to a standard Minecraft server at your own risk!");
        }

        this.socket = io(ip);

        this.socket.on('connect', () => {
            console.log('Connected to server');
        });

        this.socket.on('blockUpdate', (data: { x: number, y: number, z: number, type: number }) => {
            this.world.setBlock(data.x, data.y, data.z, data.type);
        });

        this.socket.on('playerMove', (data: { id: string, x: number, y: number, z: number }) => {
            // Update other players' positions
        });
    }

    public sendBlockUpdate(x: number, y: number, z: number, type: number) {
        if (this.socket?.connected) {
            this.socket.emit('blockUpdate', { x, y, z, type });
        }
    }

    public sendPlayerMove(x: number, y: number, z: number) {
        if (this.socket?.connected) {
            this.socket.emit('playerMove', { x, y, z });
        }
    }
}
