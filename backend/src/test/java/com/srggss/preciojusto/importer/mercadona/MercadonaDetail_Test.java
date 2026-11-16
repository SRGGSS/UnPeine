package com.srggss.preciojusto.importer.mercadona;

import static org.junit.jupiter.api.Assertions.*;

import java.io.InputStream;

import org.junit.jupiter.api.Test;

import tools.jackson.databind.ObjectMapper;

public class MercadonaDetail_Test {
    private final ObjectMapper mapper = new ObjectMapper();


    @Test
    void parseaElIndiceDeCategorias() throws Exception {
        // 1. Cargar el archivo de src/test/resources
        InputStream exampleInput =  MercadonaDetail_Test.class.getClassLoader().getResourceAsStream("mercadona/DatosMercadona_Cat112.json");

        assertNotNull(exampleInput);

        MercadonaCategoryDetail tree = mapper.readValue(exampleInput, MercadonaCategoryDetail.class);

        // Nivel 1: raíz
        assertNotNull(tree.categories());
        assertFalse(tree.categories().isEmpty());

        // Nivel 2: sección
        MercadonaCategoryDetail.Product primerArticulo = tree.categories().get(0).products().get(0);

        // Nivel 3: sus subcategorías
        assertNotNull(primerArticulo);
        
        assertEquals("4241", primerArticulo.id());
        assertEquals("Aceite de oliva 0,4º Hacendado", primerArticulo.display_name());
        assertEquals("https://prod-mercadona.imgix.net/images/3b8cde7b3cb069ee0316029012cf8562.jpg?fit=crop&h=300&w=300", primerArticulo.thumbnail());
        //Agregar test: thumbnail tras métdodo quitar crop
        assertNotNull(primerArticulo.price_instructions());


        //Comprobación price_instructions
        MercadonaCategoryDetail.Price priceIns = primerArticulo.price_instructions();

        assertEquals(5, priceIns.unit_size());
        assertEquals("l", priceIns.size_format());
        assertEquals("16.75", priceIns.unit_price());
        assertEquals("       17.25", priceIns.previous_unit_price());

        //Agregar comprobaciones cambio string a float
    }
}
