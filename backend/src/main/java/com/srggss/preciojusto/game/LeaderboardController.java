package com.srggss.preciojusto.game;

import java.util.List;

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
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/daily")
public class LeaderboardController {

    public record LeaderboardEntryResponse(int score, String name, int durationSeconds, int id) {}
    public record LeaderboardEntryRequest(@Min(0) @Max(2500) int score,@NotBlank @Size(max=30) String name,@Min(0) int durationSeconds) {}
    public record LeaderboardEntryRankedResponse(int id, int position) {}

    public record UpdateNameRequest(String name, int id) {}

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

    @PostMapping("/rankme")
    public LeaderboardEntryRankedResponse saveTodaysGame(@Valid @RequestBody LeaderboardEntryRequest leaderboardEntryRequest)
    {
        return service.saveTodaysGame(leaderboardEntryRequest);
    }

    @PostMapping("/updatename")
    public void updateName(@Valid @RequestBody UpdateNameRequest updateNameRequest)
    {
        service.updateName(updateNameRequest);
    }
}
