import { Scene, GameObjects } from 'phaser';
import { GameManager } from '../GameManager';
import { EventBus } from '../EventBus';

interface RankingEntry {
    playerId: string;
    playerName: string;
    score: number;
    totalDeaths: number;
}

export class RankingScene extends Scene {

    private gameId: string = 'escape-the-dungeon'; 
    private backendUrl: string = 'http://localhost:8081'; 
    private loadingText: GameObjects.Text; 
    private api: any;

    constructor() {
        super('RankingScene');
    }

    async create() {
        const { width, height } = this.scale;

        this.add.image(width / 2, height / 2, 'backgroundScore')
            .setDisplaySize(width, height)
            .setOrigin(0.5);

        const panel = this.add.image(width / 2, height / 2, 'MenuRanking')
            .setScale(0.75) 
            .setDepth(10);
        const uiDepth = 11;

        this.add.text(panel.x, panel.y - 240, 'Ranking', {
            fontFamily: 'Arial Black', fontSize: 48, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        }).setOrigin(0.5).setDepth(uiDepth);

        this.loadingText = this.add.text(panel.x, panel.y - 50, 'Cargando...', {
            fontFamily: 'Arial', fontSize: 32, color: '#ffffff',
        }).setOrigin(0.5).setDepth(uiDepth);

        this.createButton(panel.x - 150, panel.y + 180, 'Volver a Jugar', () => {
            GameManager.resetGame();
            this.scene.start('Game');
        }).setDepth(uiDepth);
        
        this.createButton(panel.x + 150, panel.y + 180, 'Salir al Menú', () => {
            this.scene.start('MainMenu');
        }).setDepth(uiDepth);
            
        EventBus.emit('current-scene-ready', this);

        this.loadRankingData(panel);
    }

    async loadRankingData(panel: GameObjects.Image) {
        
        try {
            const url = `${this.backendUrl}/api/game/${this.gameId}/ranking`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.status}`);
            }

            const rankingList: RankingEntry[] = await response.json();

            this.loadingText.destroy();

            
            if (rankingList.length === 0) {
                this.add.text(panel.x, panel.y - 50, '¡Sé el primero en el ranking!', {
                    fontFamily: 'Arial', fontSize: 24, color: '#ffff00',
                }).setOrigin(0.5).setDepth(11);
                return;
            }

            let yPos = panel.y - 160; 
            
            rankingList.slice(0, 5).forEach((entry, index) => {
                const rank = index + 1;
                const playerName = entry.playerName;
                const score = entry.score;

                const text = `${rank}.       ${playerName}    -    ${score}`;

                this.add.text(panel.x, yPos, text, {
                    fontFamily: 'Arial', fontSize: 28, color: '#ffffff',
                }).setOrigin(0.5).setDepth(11);

                yPos += 60; 
            });

        } catch (error) {
            console.error('Error al cargar el ranking:', error);
            this.loadingText.setText('No se pudo cargar el ranking');
            this.loadingText.setColor('#ff0000'); // Color rojo
        }
    }

    createButton(x: number, y: number, text: string, onClick: () => void): GameObjects.Text {
        const button = this.add.text(x, y, text, {
            fontFamily: 'Arial Black',
            fontSize: 30,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true })
            .on('pointerdown', onClick)
            .on('pointerover', () => button.setStyle({ color: '#4A0000' }))
            .on('pointerout', () => button.setStyle({ color: '#fff' }));
        
        return button;
    }
}