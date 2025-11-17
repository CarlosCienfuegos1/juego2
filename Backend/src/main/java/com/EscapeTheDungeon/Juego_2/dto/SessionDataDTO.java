package com.EscapeTheDungeon.Juego_2.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class SessionDataDTO {
    
    private String playerId;
    private String playerName;
    private int score;
    private int totalDeaths;
    private int timePlayed;
}
