package com.srggss.preciojusto.game.endless;


import org.springframework.stereotype.Service;

import com.srggss.preciojusto.game.endless.EndlessController.ProductResponse;
import com.srggss.preciojusto.product.Product;
import com.srggss.preciojusto.product.ProductRepository;

@Service
public class EndlessService {
    
    private final ProductRepository productRepository;

    public EndlessService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }


    
    public ProductResponse getRandomProduct()
    {
        Product p = productRepository.findRandomProduct();

        ProductResponse productResponse = new ProductResponse(p.getId(), p.getName(), p.getImage(), p.getUnit(), p.getAmount());
        return productResponse;
    }

}
