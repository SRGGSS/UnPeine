package com.srggss.preciojusto.game;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.srggss.preciojusto.game.GuessController.GuessRequest;
import com.srggss.preciojusto.game.GuessController.GuessResponse;
import com.srggss.preciojusto.product.Product;
import com.srggss.preciojusto.product.ProductRepository;

@Service
public class GuessService {

    private final ProductRepository productRepository;

    public GuessService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }
    
    
    public GuessResponse checkResponse(GuessRequest guessedPrice)
    {
        Product p = productRepository.findById(guessedPrice.productId()).orElse(null);
        if(p==null)
        {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        float correctPrice = p.getPrice().floatValue();
        int points = Math.max(0, Math.round((1 - (Math.abs(correctPrice - guessedPrice.guessedPrice().floatValue())*1.5f/correctPrice))*500f));   //Max = 500

        GuessResponse guessResponse = new GuessResponse(p.getPrice(), points);
        return guessResponse;
    }
}
