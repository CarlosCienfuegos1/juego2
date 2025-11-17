package com.EscapeTheDungeon.Juego_2.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RankingDTO {
    
    private String playerId;
    private String playerName;
    private int score;
    private int totalDeaths;
}
