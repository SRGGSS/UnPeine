package com.srggss.preciojusto.importer.mercadona;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.srggss.preciojusto.product.ProductRepository;

@SpringBootTest
class MercadonaImportAllProducts_Test {


    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private MercadonaImporter importer;

    @Test
    void importAllProducts() throws Exception { //Run every time tha product table needs to be filled/updated

        
        importer.importProducts();
        System.out.println("Products stored: " + productRepository.count());
       
    }

}
