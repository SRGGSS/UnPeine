package com.srggss.preciojusto.game.daily;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.srggss.preciojusto.game.daily.DailyService.SavedScoreResponse;
import com.srggss.preciojusto.game.endless.EndlessController.ProductResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/daily")
public class DailyController {
     
    public record DailyProductResponse(List<ProductResponse> products) {}

    public record ScoreRequest(@Min(0) @NotNull BigDecimal guessedPrice,@NotNull UUID uuid) {}

    public record DistributionDTO(int[] ranges) {}

    private final DailyService service;

    public DailyController(DailyService service) {
        this.service = service;
    }


    @GetMapping("/round")
    public DailyProductResponse getDailyProduct()
    {
        return service.getDailyProducts();
    }

    @PostMapping("/score")  //Gets current game, updates score and creates newest GuessDataEntry, returns score, correct Price and leaderboard position if the game ended
    public SavedScoreResponse saveScore(@Valid @RequestBody ScoreRequest scoreRequest)
    {
        return service.saveScore(scoreRequest);
    }

    @GetMapping("/distribution")
    public DistributionDTO getDistribution()    //Returns the count of players for each score range
    {
        return service.getDistribution();
    }

}
