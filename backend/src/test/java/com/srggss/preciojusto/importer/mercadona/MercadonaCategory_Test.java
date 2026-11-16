package com.srggss.preciojusto.importer.mercadona;

import static org.junit.jupiter.api.Assertions.*;

import java.io.InputStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class MercadonaCategory_Test{
    
    private final ObjectMapper mapper = new ObjectMapper();


    @Test
    void parseaElIndiceDeCategorias() throws Exception {
        // 1. Cargar el archivo de src/test/resources
        InputStream exampleInput =  MercadonaCategory_Test.class.getClassLoader().getResourceAsStream("mercadona/DatosMercadona.json");

        assertNotNull(exampleInput);
        

        MercadonaCategoryTree tree = mapper.readValue(exampleInput, MercadonaCategoryTree.class);

        // Nivel 1: raíz
        assertNotNull(tree.results());
        assertFalse(tree.results().isEmpty());

        // Nivel 2: primera categoría
        MercadonaCategoryTree.TopCategory primera = tree.results().get(0);
        assertEquals("Aceite, especias y salsas", primera.name());

        // Nivel 3: sus subcategorías
        assertNotNull(primera.categories());
        assertFalse(primera.categories().isEmpty());
        assertEquals(112, primera.categories().get(0).id());
        assertEquals("Aceite, vinagre y sal", primera.categories().get(0).name());

    }

}