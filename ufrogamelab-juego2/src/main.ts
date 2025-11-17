import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { GamePlatformAPI } from './game/api/GamePlatformAPI'; // Ajusta la ruta según donde creaste el archivo

// 1. Leer parámetros URL
const params = new URLSearchParams(window.location.search);
const token = params.get('token');
const gameId = params.get('gameId');
const apiUrl = params.get('apiUrl') || 'http://localhost:8080/v1'; // Default local

// Función de bloqueo
function showAccessDenied() {
    document.body.innerHTML = `
        <div style="color: white; text-align: center; padding-top: 20%;">
            <h1>🚫 Acceso Denegado</h1>
            <p>Inicia el juego desde la biblioteca.</p>
        </div>
    `;
    document.body.style.backgroundColor = "#000";
}

async function init() {
    // 2. Validación básica
    if (!token || !gameId) {
        showAccessDenied();
        return;
    }

    // 3. Instanciar API y validar con Backend
    const api = new GamePlatformAPI(token, gameId, apiUrl);
    const isValid = await api.validateSession();

    if (isValid) {
        // 4. Éxito: Guardamos la API globalmente e iniciamos Vue
        (window as any).gameApi = api;
        createApp(App).mount('#app');
    } else {
        showAccessDenied();
    }
}

init();