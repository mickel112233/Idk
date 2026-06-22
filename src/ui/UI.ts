export class UI {
    private container: HTMLDivElement;

    private onJoystickMove: (x: number, y: number) => void = () => {};

    private onBlockSelect: (type: number) => void = () => {};

    constructor() {
        this.container = document.createElement('div');
        this.container.id = 'ui-container';
        this.container.style.position = 'fixed';
        this.container.style.top = '0';
        this.container.style.left = '0';
        this.container.style.width = '100%';
        this.container.style.height = '100%';
        this.container.style.pointerEvents = 'none';
        document.body.appendChild(this.container);

        this.createCrosshair();
        this.createJoystick();
        this.createSplashScreen();
        this.createHotbar();
        this.createStats();
    }

    private createCrosshair() {
        const crosshair = document.createElement('div');
        crosshair.style.position = 'absolute';
        crosshair.style.top = '50%';
        crosshair.style.left = '50%';
        crosshair.style.width = '20px';
        crosshair.style.height = '20px';
        crosshair.style.border = '2px solid white';
        crosshair.style.borderRadius = '50%';
        crosshair.style.transform = 'translate(-50%, -50%)';
        this.container.appendChild(crosshair);
    }

    private createJoystick() {
        const joystick = document.createElement('div');
        joystick.id = 'virtual-joystick';
        joystick.style.position = 'absolute';
        joystick.style.bottom = '50px';
        joystick.style.left = '50px';
        joystick.style.width = '120px';
        joystick.style.height = '120px';
        joystick.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
        joystick.style.borderRadius = '50%';
        joystick.style.pointerEvents = 'auto';
        joystick.style.display = 'none';

        const knob = document.createElement('div');
        knob.style.position = 'absolute';
        knob.style.top = '50%';
        knob.style.left = '50%';
        knob.style.width = '40px';
        knob.style.height = '40px';
        knob.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
        knob.style.borderRadius = '50%';
        knob.style.transform = 'translate(-50%, -50%)';
        joystick.appendChild(knob);

        if ('ontouchstart' in window) {
            joystick.style.display = 'block';
        }

        joystick.addEventListener('touchstart', (e) => e.preventDefault());
        joystick.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const rect = joystick.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            let dx = touch.clientX - centerX;
            let dy = touch.clientY - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const maxDist = rect.width / 2;

            if (dist > maxDist) {
                dx *= maxDist / dist;
                dy *= maxDist / dist;
            }

            knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
            this.onJoystickMove(dx / maxDist, dy / maxDist);
        });

        joystick.addEventListener('touchend', () => {
            knob.style.transform = 'translate(-50%, -50%)';
            this.onJoystickMove(0, 0);
        });

        this.container.appendChild(joystick);
    }

    public setOnJoystickMove(callback: (x: number, y: number) => void) {
        this.onJoystickMove = callback;
    }

    private createStats() {
        const stats = document.createElement('div');
        stats.style.position = 'absolute';
        stats.style.bottom = '80px';
        stats.style.left = '50%';
        stats.style.transform = 'translateX(-50%)';
        stats.style.display = 'flex';
        stats.style.gap = '20px';
        stats.style.pointerEvents = 'none';

        const health = document.createElement('div');
        health.innerHTML = '❤️'.repeat(10);
        health.style.fontSize = '20px';

        const food = document.createElement('div');
        food.innerHTML = '🍖'.repeat(10);
        food.style.fontSize = '20px';

        stats.appendChild(health);
        stats.appendChild(food);
        this.container.appendChild(stats);
    }

    private createHotbar() {
        const hotbar = document.createElement('div');
        hotbar.style.position = 'absolute';
        hotbar.style.bottom = '20px';
        hotbar.style.left = '50%';
        hotbar.style.transform = 'translateX(-50%)';
        hotbar.style.display = 'flex';
        hotbar.style.gap = '5px';
        hotbar.style.padding = '5px';
        hotbar.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        hotbar.style.borderRadius = '5px';
        hotbar.style.pointerEvents = 'auto';

        const blocks = [
            { id: 1, name: 'Dirt', color: '#8B4513' },
            { id: 2, name: 'Grass', color: '#228B22' },
            { id: 3, name: 'Stone', color: '#888888' },
            { id: 4, name: 'Wood', color: '#A0522D' },
            { id: 11, name: 'Cobble', color: '#777777' },
            { id: 12, name: 'Planks', color: '#D2B48C' },
        ];

        blocks.forEach((block, index) => {
            const slot = document.createElement('div');
            slot.style.width = '40px';
            slot.style.height = '40px';
            slot.style.backgroundColor = block.color;
            slot.style.border = index === 0 ? '3px solid white' : '1px solid #444';
            slot.style.cursor = 'pointer';
            slot.title = block.name;

            slot.onclick = () => {
                Array.from(hotbar.children).forEach(child => (child as HTMLElement).style.border = '1px solid #444');
                slot.style.border = '3px solid white';
                this.onBlockSelect(block.id);
            };

            hotbar.appendChild(slot);
        });

        this.container.appendChild(hotbar);
    }

    public setOnBlockSelect(callback: (type: number) => void) {
        this.onBlockSelect = callback;
    }

    private createSplashScreen() {
        const splash = document.createElement('div');
        splash.id = 'splash-screen';
        splash.style.position = 'fixed';
        splash.style.top = '0';
        splash.style.left = '0';
        splash.style.width = '100%';
        splash.style.height = '100%';
        splash.style.backgroundColor = '#111';
        splash.style.display = 'flex';
        splash.style.flexDirection = 'column';
        splash.style.justifyContent = 'center';
        splash.style.alignItems = 'center';
        splash.style.zIndex = '1000';
        splash.style.pointerEvents = 'auto';

        const title = document.createElement('h1');
        title.textContent = 'ClawCraft';
        title.style.color = '#fff';
        title.style.fontSize = '64px';
        title.style.fontFamily = 'monospace';
        title.style.textShadow = '4px 4px #444';
        title.style.margin = '0';

        const subtitle = document.createElement('p');
        subtitle.textContent = 'Loading World...';
        subtitle.style.color = '#888';
        subtitle.style.fontFamily = 'monospace';

        splash.appendChild(title);
        splash.appendChild(subtitle);
        this.container.appendChild(splash);

        // Hide splash screen after 3 seconds
        setTimeout(() => {
            splash.style.opacity = '0';
            splash.style.transition = 'opacity 1s ease';
            setTimeout(() => splash.remove(), 1000);
        }, 3000);
    }

    public showMessage(text: string) {
        const msg = document.createElement('div');
        msg.textContent = text;
        msg.style.position = 'absolute';
        msg.style.bottom = '100px';
        msg.style.width = '100%';
        msg.style.textAlign = 'center';
        msg.style.color = 'white';
        msg.style.fontSize = '20px';
        msg.style.fontFamily = 'monospace';
        msg.style.textShadow = '2px 2px #000';
        this.container.appendChild(msg);
        setTimeout(() => msg.remove(), 3000);
    }
}
