package com.EscapeTheDungeon.Juego_2.service;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.EscapeTheDungeon.Juego_2.dto.RankingDTO;
import com.EscapeTheDungeon.Juego_2.dto.SessionDataDTO;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GameDataService {

    private final ObjectMapper objectMapper = new ObjectMapper(); 
   
    private static final String DATA_DIR = "data"; 

    public GameDataService() {
        new File(DATA_DIR).mkdir();
    }

    // Lógica del Ranking 

    public List<RankingDTO> getRanking(String gameId) {
   
        File rankingFile = getDataFile(gameId, "ranking");

        return readJsonFile(rankingFile, new TypeReference<List<RankingDTO>>() {});
    }

    public void processSessionData(String gameId, SessionDataDTO data) {
        
        appendToHistory(gameId, data);

        updateRanking(gameId, data);
    }


    // Métodos Auxiliares
 
    
    /**
     * MÉTODO AUXILIAR 1: Lector de JSON Genérico
     * Lee CUALQUIER archivo JSON y lo convierte en CUALQUIER tipo de Lista.
     */
    private <T> List<T> readJsonFile(File file, TypeReference<List<T>> typeRef) {
        if (!file.exists()) {
            return new ArrayList<>();
        }
        
        try {
            return objectMapper.readValue(file, typeRef);
        } catch (IOException e) {
            System.err.println("Error al leer " + file.getName() + ": " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * MÉTODO AUXILIAR 2: Escritor de JSON Genérico
     * Convierte CUALQUIER lista de Java y la escribe en CUALQUIER archivo.
     */
    private <T> void writeJsonFile(File file, List<T> data) {
        try {
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(file, data);
        } catch (IOException e) {
            System.err.println("Error al escribir " + file.getName() + ": " + e.getMessage());
        }
    }

    /**
     * MÉTODO AUXILIAR 3: Constructor de Rutas de Archivo
     * Crea un nombre de archivo seguro.
     */
    private File getDataFile(String gameId, String type) {
        String safeGameId = gameId.replaceAll("[^a-zA-Z0-9_\\-]", "");
        return new File(DATA_DIR + File.separator + type + "-" + safeGameId + ".json");
    }

    /**
     * MÉTODO AUXILIAR 4: Lógica de Historial
     * Añade la sesión de juego al archivo historial-[gameId].json
     */
    private void appendToHistory(String gameId, SessionDataDTO data) {
        File historyFile = getDataFile(gameId, "historial");
        
        List<SessionDataDTO> history = readJsonFile(historyFile, new TypeReference<List<SessionDataDTO>>() {});

        history.add(data);

        writeJsonFile(historyFile, history);
        System.out.println("Datos de sesión guardados en el historial para: " + gameId);
    }

    /**
     * MÉTODO AUXILIAR 5: Lógica de Ranking
     * Comprueba si el puntaje de la sesión es un nuevo récord y actualiza ranking-[gameId].json
     */
    private void updateRanking(String gameId, SessionDataDTO data) {
        File rankingFile = getDataFile(gameId, "ranking");

        List<RankingDTO> ranking = readJsonFile(rankingFile, new TypeReference<List<RankingDTO>>() {});

        Optional<RankingDTO> existingEntry = ranking.stream()
                .filter(entry -> entry.getPlayerId().equals(data.getPlayerId()))
                .findFirst();

        boolean needsSave = false; 

        if (existingEntry.isPresent()) {
            RankingDTO playerRecord = existingEntry.get();

            if (data.getScore() > playerRecord.getScore()) {
                System.out.println("Nuevo récord detectado para: " + data.getPlayerId());
                playerRecord.setScore(data.getScore());
                playerRecord.setPlayerName(data.getPlayerName());
                playerRecord.setTotalDeaths(data.getTotalDeaths());
                needsSave = true; 
            }
        } else {
            System.out.println("Primer récord guardado para: " + data.getPlayerId());

            RankingDTO newEntry = new RankingDTO(
                data.getPlayerId(),
                data.getPlayerName(),
                data.getScore(),
                data.getTotalDeaths()
            );
            ranking.add(newEntry);
            needsSave = true; 
        }

        if (needsSave) {
            ranking.sort(Comparator.comparingInt(RankingDTO::getScore).reversed());

            writeJsonFile(rankingFile, ranking);
            System.out.println("Ranking actualizado para: " + gameId);
        }
    }

}
