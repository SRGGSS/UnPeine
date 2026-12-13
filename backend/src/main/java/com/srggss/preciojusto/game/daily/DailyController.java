package com.srggss.preciojusto.game.daily;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.srggss.preciojusto.game.endless.EndlessController.ProductResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/daily")
public class DailyController {
     
    public record DailyProductResponse(List<ProductResponse> productos) {}

    public record ScoreDTO(@Min(0) @Max(2500) int score) {}

    public record DistributionDTO(int[] rangos) {}

    private final DailyService service;

    public DailyController(DailyService service) {
        this.service = service;
    }


    @GetMapping("/round")
    public DailyProductResponse getRandomProduct()
    {
        return service.getRandomProducts();
    }

    @PostMapping("/score")
    public void saveScore(@Valid @RequestBody ScoreDTO score)
    {
        service.saveScore(score);
    }

    @GetMapping("/distribution")
    public DistributionDTO getDistribution()
    {
        return service.getDistribution();
    }

}
