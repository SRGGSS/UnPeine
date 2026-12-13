package com.srggss.preciojusto.game.endless;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/endless")
public class EndlessController {
     
    public record ProductResponse(String id, String name, String image, String size_format, BigDecimal unit_size) {}

    private final EndlessService service;

    public EndlessController(EndlessService service) {
        this.service = service;
    }


    @GetMapping("/round")
    public ProductResponse getRandomProduct()
    {
        return service.getRandomProduct();
    }

    
}
