package com.srggss.preciojusto.importer.mercadona;

import java.util.List;
import java.util.Random;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryDetail.Product;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryDetail.Section;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryTree.SubCategory;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryTree.TopCategory;

@Component  
public class MercadonaClient {
    
    private final RestClient restClient;

    public MercadonaClient(RestClient.Builder builder) {
        this.restClient = builder.baseUrl("https://tienda.mercadona.es/api").build();  //https://docs.spring.io/spring-framework/reference/integration/rest-clients.html#rest-restclient
    }

    public MercadonaCategoryTree getCategories()
    {
        return restClient.get().uri("/categories/").retrieve().body(MercadonaCategoryTree.class);
    }

    public MercadonaCategoryDetail getCategoryDetail(int id)
    {
        return restClient.get().uri("/categories/{id}", id).retrieve().body(MercadonaCategoryDetail.class);
    }

    public Product GetRandomItem()
    {
        Random random = new Random();

        List<TopCategory> categorias = getCategories().results();
        List<SubCategory> subCategorias = categorias.get(random.nextInt(categorias.size())).categories();   //Una de las categorias elegidas al azar
        SubCategory subCategoria_Selecc = subCategorias.get(random.nextInt(subCategorias.size()));
        
        MercadonaCategoryDetail seccion = restClient.get().uri("/categories/{id}", subCategoria_Selecc.id()).retrieve().body(MercadonaCategoryDetail.class);
        Section productosEnCategoria = seccion.categories().get(random.nextInt(seccion.categories().size()));
        List<Product> productos = productosEnCategoria.products();
        return productos.get(random.nextInt(productos.size()));
    }

}
