package com.EscapeTheDungeon.Juego_2.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.EscapeTheDungeon.Juego_2.dto.RankingDTO;
import com.EscapeTheDungeon.Juego_2.dto.SessionDataDTO;
import com.EscapeTheDungeon.Juego_2.service.GameDataService;

@CrossOrigin(origins = "http://localhost:8080") 
@RestController
@RequestMapping("/api")
public class GameController {

    @Autowired
    private GameDataService gameDataService;

    /**
     * Devuelve el ranking del juego 
     *
     * @param gameId El ID del juego 
     * @return Una lista de objetos RankingDTO en formato JSON.
     */
    @GetMapping("/game/{gameId}/ranking")
    public ResponseEntity<List<RankingDTO>> getRanking(@PathVariable String gameId) {
        
        System.out.println("Solicitud de ranking recibida para el juego: " + gameId);
        
        List<RankingDTO> ranking = gameDataService.getRanking(gameId);

        return ResponseEntity.ok(ranking);
    }

    /**
     * Recibe los datos de una sesión de juego terminada 
     *
     * @param gameId El ID del juego 
     * @param sessionData El body de la petición JSON, convertido a un DTO
     * @return Una respuesta HTTP 200 OK vacía
     */
    @PostMapping("/game/{gameId}/sendData")
    public ResponseEntity<Void> sendData(
            @PathVariable String gameId, 
            @RequestBody SessionDataDTO sessionData
    ) {
        System.out.println("Solicitud POST /sendData recibida para: " + gameId);
        System.out.println("Datos recibidos: " + sessionData);

        gameDataService.processSessionData(gameId, sessionData);

        return ResponseEntity.ok().build();
    }

}