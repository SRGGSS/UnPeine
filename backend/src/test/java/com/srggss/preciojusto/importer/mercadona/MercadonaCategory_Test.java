package com.srggss.preciojusto.importer.mercadona;

import static org.junit.jupiter.api.Assertions.*;

import java.io.InputStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class MercadonaCategory_Test{
    
    private final ObjectMapper mapper = new ObjectMapper();


    @Test
    void testDeserializeCategoryTree() throws Exception {
        //Loads the file
        InputStream exampleInput =  MercadonaCategory_Test.class.getClassLoader().getResourceAsStream("mercadona/DatosMercadona.json");

        assertNotNull(exampleInput);
        

        MercadonaCategoryTree tree = mapper.readValue(exampleInput, MercadonaCategoryTree.class);

        //Root
        assertNotNull(tree.results());
        assertFalse(tree.results().isEmpty());

        //First category
        MercadonaCategoryTree.TopCategory primera = tree.results().get(0);
        assertEquals("Aceite, especias y salsas", primera.name());

        //It's subcategories
        assertNotNull(primera.categories());
        assertFalse(primera.categories().isEmpty());
        assertEquals(112, primera.categories().get(0).id());
        assertEquals("Aceite, vinagre y sal", primera.categories().get(0).name());

    }

}