package com.srggss.preciojusto.importer.mercadona;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;

import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryDetail.Price;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryDetail.Section;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryTree.SubCategory;
import com.srggss.preciojusto.importer.mercadona.MercadonaCategoryTree.TopCategory;
import com.srggss.preciojusto.product.ProductRepository;
import com.srggss.preciojusto.product.Product;

@Service
public class MercadonaImporter {
    
    private final MercadonaClient client;
    private final ProductRepository productRepository;

    public MercadonaImporter(MercadonaClient mercadonaClient, ProductRepository pr)
    {
        client = mercadonaClient;
        productRepository = pr;
    }

    public void importProducts()
    {       
        List<Integer> subcategoriasIDs = getAllCategories();
        
        for(int i = 0; i < subcategoriasIDs.size(); i++)    //Bucle para registrar información de cada producto
        {
            MercadonaCategoryDetail mercadonaCD = client.getCategoryDetail(subcategoriasIDs.get(i));
            List<Section> sectionList = mercadonaCD.categories();
            for(int j = 0; j < sectionList.size(); j++)
            {
                List<MercadonaCategoryDetail.Product> productList = sectionList.get(j).products();
                for(int k = 0; k < productList.size(); k++)
                {
                    MercadonaCategoryDetail.Product productData = productList.get(k);

                    dataToProduct(productData);
                    
                }
            }
            
            System.out.println("Category " + (i+1) +"/" + subcategoriasIDs.size());
            try {
            Thread.sleep(500);
            }
            catch (InterruptedException e) {

            }

        }
    }

    public List<Integer> getAllCategories()
    {
        MercadonaCategoryTree mercadonaCT = client.getCategories();
        List<TopCategory> resultsMCT = mercadonaCT.results();
        List<Integer> subcategoriasIDs = new ArrayList<Integer>();

        for(int i = 0; i < resultsMCT.size(); i++)  //Bucle para registrar todos los IDs de las subcategorias
        {
            List<SubCategory> subCategories = resultsMCT.get(i).categories();

            for(int j = 0; j < subCategories.size(); j++)
            {
                subcategoriasIDs.add(subCategories.get(j).id());
            }

        }

        return subcategoriasIDs;
    }

    boolean dataToProduct(MercadonaCategoryDetail.Product productData)
    {
        try{
            Price priceInstructions = productData.price_instructions();

            if(Objects.isNull(priceInstructions.unit_price()))  //No es válido
            {
                return false;
            }

            String miniatura = productData.thumbnail();
        
            Product product = new Product(  //Se traduce a Product
                "Merc_" + productData.id(), //Marca de donde pertenece
                productData.display_name(),
                miniatura.substring(0, miniatura.length()-21),  //Quita el ?fit=crop&h=300&w=300, para que se vea a buena calidad
                priceInstructions.size_format(),
                priceInstructions.unit_size(),
                new BigDecimal(priceInstructions.unit_price()),
                Objects.isNull(priceInstructions.previous_unit_price()) ?  new BigDecimal(priceInstructions.unit_price()) : new BigDecimal(priceInstructions.previous_unit_price())  //Si no está rebajado no tendrá previo, por loq eu se introduce el actual
            );

            productRepository.save(product);
            return true;
        }
        catch(Exception e)
        {
            return false;
        }
        
    }
}
