package com.srggss.preciojusto.game;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/")
public class GuessController {
     
    public record ProductResponse(String id, String name, String image, String size_format, BigDecimal unit_size) {}
    public record GuessResponse(BigDecimal correctPrice, int puntuation) {}
    public record GuessRequest(String productId, BigDecimal guessedPrice) {}

    private final GuessService service;

    public GuessController(GuessService service) {
        this.service = service;
    }


    @PostMapping("/guess")
    public GuessResponse checkResponse(@RequestBody GuessRequest guessRequest)
    {
        return service.checkResponse(guessRequest);
    }
    
}
