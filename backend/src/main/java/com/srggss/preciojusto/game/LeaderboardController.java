package com.srggss.preciojusto.game;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/daily")
public class LeaderboardController {

    public record LeaderboardEntryResponse(int score, String name, int id) {}
    public record LeaderboardEntryRequest(@NotBlank @Size(max=30) String name, @NotNull UUID uuid) {}
    public record LeaderboardEntryRankedResponse(int position) {}
    public record GuessData(BigDecimal correctPrice, BigDecimal guessedPrice, int score) {}
    public record DataResponse(List<GuessData> data, Integer leaderboardEntryID) {}

    private final LeaderboardService service;
    
    public LeaderboardController(LeaderboardService service) {
        this.service = service;
    }

    @GetMapping("/ranking")
    public List<LeaderboardEntryResponse> getTop10()
    {
        return service.getTop10();
    }

    @GetMapping("/betterthan")
    public Integer playersBelow(@Valid @RequestParam @Min(0) @Max(2500) Integer puntuacion)
    {
        return service.playersBelow(puntuacion);
    }

    @PostMapping("/savegame")
    public int saveTodaysGame(@Valid @RequestBody LeaderboardEntryRequest leaderboardEntryRequest)
    {
        return service.saveTodaysGame(leaderboardEntryRequest);
    }

    @PostMapping("/genuuid")
    public UUID  genUUID()
    {
        return service.genUUID();
    }

    @GetMapping("/getdata")
    public DataResponse getData(@Valid @RequestParam UUID uuid)
    {
        return service.getData(uuid);
    }
}
