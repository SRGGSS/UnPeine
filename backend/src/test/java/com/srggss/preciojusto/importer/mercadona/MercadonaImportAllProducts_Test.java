package com.srggss.preciojusto.importer.mercadona;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.client.RestClient;

import com.srggss.preciojusto.product.ProductRepository;

@SpringBootTest
class MercadonaImportAllProducts_Test {


    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private MercadonaImporter importer;

    @Test
    void importAllProducts() throws Exception {

        
        importer.importProducts();
        System.out.println("Products stored: " + productRepository.count());
       
    }

}
