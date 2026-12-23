package com.srggss.preciojusto.importer.mercadona;


import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryDetail.Product;


class MercadonaClient_Test {

    @Disabled
    @Test
    void testRetrieveCategoryDetails() throws Exception {

        MercadonaClient mc = new MercadonaClient(RestClient.builder());
        
        MercadonaCategoryTree categoryTree = mc.getCategories();
        assertNotNull(categoryTree);


        MercadonaCategoryDetail categoryDetail = mc.getCategoryDetail(categoryTree.results().get(0).categories().get(0).id());  //First subcategory of the first category
        assertNotNull(categoryDetail);

        Product firsProduct = categoryDetail.categories().get(0).products().get(0);  //First article 
        assertEquals("4241", firsProduct.id());
        assertEquals("Aceite de oliva 0,4º Hacendado", firsProduct.display_name());
    }

}
