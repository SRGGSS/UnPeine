package com.srggss.preciojusto.importer.mercadona;

import static org.junit.jupiter.api.Assertions.*;

import java.io.InputStream;
import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

import tools.jackson.databind.ObjectMapper;

public class MercadonaDetail_Test {
    private final ObjectMapper mapper = new ObjectMapper();


    @Test
    void testGetProductsInformation() throws Exception {
        //Loads input file
        InputStream exampleInput =  MercadonaDetail_Test.class.getClassLoader().getResourceAsStream("mercadona/DatosMercadona_Cat112.json");

        assertNotNull(exampleInput);

        MercadonaCategoryDetail tree = mapper.readValue(exampleInput, MercadonaCategoryDetail.class);


        assertNotNull(tree.categories());
        assertFalse(tree.categories().isEmpty());


        MercadonaCategoryDetail.Product firsProduct = tree.categories().get(0).products().get(0);


        assertNotNull(firsProduct);
        
        //First product's asserts
        assertEquals("4241", firsProduct.id());
        assertEquals("Aceite de oliva 0,4º Hacendado", firsProduct.display_name());
        assertEquals("https://prod-mercadona.imgix.net/images/3b8cde7b3cb069ee0316029012cf8562.jpg?fit=crop&h=300&w=300", firsProduct.thumbnail());
  
    
        assertNotNull(firsProduct.price_instructions());


        //price_instructions check
        MercadonaCategoryDetail.Price priceIns = firsProduct.price_instructions();

        assertEquals(new BigDecimal(5), priceIns.unit_size());
        assertEquals("l", priceIns.size_format());
        assertEquals("16.75", priceIns.unit_price());
        assertEquals("       17.25", priceIns.previous_unit_price());
    }
}
