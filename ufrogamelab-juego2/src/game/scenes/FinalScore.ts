import { GameObjects, Scene } from 'phaser';
import { GameManager } from '../GameManager';
import { Game } from './Game';

/**
 * Final score scene presented after all levels have been completed.
 * Displays the score for each level, the total number of deaths and
 * the final aggregate score.  The player can choose to restart the
 * game from here.
 */

interface SessionData {
    playerId: string;
    playerName: string;
    score: number;
    totalDeaths: number;
    timePlayed: number; 
}

export class FinalScore extends Scene {
  backgroundScore: GameObjects.Image;

  private backendUrl: string = 'http://localhost:8081'; 
  private gameId: string = 'escape-the-dungeon';

  constructor() {
    super({ key: 'FinalScore' });
  }

  create(): void {
    // background
    this.backgroundScore = this.add.image(this.scale.width / 2, this.scale.height / 2, 'backgroundScore')
        .setDisplaySize(this.scale.width, this.scale.height)
        .setOrigin(0.5);

const w = 500, h = 600, r = 24; // ancho, alto, radio
const cx = this.scale.width / 2;
const cy = this.scale.height / 2;

const g = this.add.graphics();
g.lineStyle(4, 0x000000, 1);   // borde negro
g.fillStyle(0x4A0000, 1);      // relleno rojo
g.fillRoundedRect(-w/2, -h/2, w, h, r);
g.strokeRoundedRect(-w/2, -h/2, w, h, r);
g.setPosition(cx, cy);         // centrado


    // Title
    this.add.text(this.scale.width / 2, 180, 'Resultados finales', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Compute total score (sum of all level scores)
    const totalScore = GameManager.scores.reduce((acc, s) => acc + s, 0);

    // Display per-level scores
    const startY = 250;
    const lineHeight = 40;
    GameManager.scores.forEach((score, index) => {
      this.add.text(this.scale.width / 2, startY + index * lineHeight,
        `Nivel ${index + 1}: ${score}`, {
          fontFamily: 'Arial',
          fontSize: '32px',
          color: '#ffffff'
        }).setOrigin(0.5);
    });

    // Display total deaths
    const deathsY = startY + GameManager.scores.length * lineHeight + 20;
    this.add.text(this.scale.width / 2, deathsY, `Muertes totales: ${GameManager.deaths}`, {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Display final score (aggregate)
    const finalY = deathsY + 40;
    this.add.text(this.scale.width / 2, finalY, `Puntaje final: ${totalScore}`, {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffff00'
    }).setOrigin(0.5);

    this.sendDataToBackend(totalScore);

    // Button to restart the entire game
    const button = this.add.text(this.scale.width / 2, finalY + 80, 'Siguiente', {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#ffffff',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on('pointerdown', () => {

      this.scene.stop('UIScene');
      // Restart Game scene fresh
      this.scene.start('RankingScene');
    });

  }

  async sendDataToBackend(totalScore: number) {
        
        const dataToSend: SessionData = {
            playerId: GameManager.playerId,
            playerName: GameManager.playerName,
            score: totalScore,
            totalDeaths: GameManager.deaths,

            timePlayed: 300 
        };

        const url = `${this.backendUrl}/api/game/${this.gameId}/sendData`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend) 
            });

            if (response.ok) {
                console.log("¡Datos de la partida enviados al backend con éxito!");
            } else {
                console.error("Error al enviar los datos al backend:", response.status);
            }
        
        } catch (error) {
            console.error("Error de red al enviar los datos:", error);
        }
    }
}
