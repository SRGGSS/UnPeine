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

    public MercadonaImporter(MercadonaClient client, ProductRepository productRepository)
    {
        this.client = client;
        this.productRepository = productRepository;
    }

    public void importProducts()
    {       
        List<Integer> subcategoriesIDs = getAllCategories();
        
        for(int i = 0; i < subcategoriesIDs.size(); i++)    //Loop to register each product's information
        {
            MercadonaCategoryDetail mercadonaCD = client.getCategoryDetail(subcategoriesIDs.get(i));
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
            
            System.out.println("Category: " + (i+1) +"/" + subcategoriesIDs.size());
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
        List<Integer> subcategoriesIDs = new ArrayList<Integer>();

        for(int i = 0; i < resultsMCT.size(); i++)  //Loop to register each subcategory ID
        {
            List<SubCategory> subCategories = resultsMCT.get(i).categories();

            for(int j = 0; j < subCategories.size(); j++)
            {
                subcategoriesIDs.add(subCategories.get(j).id());
            }

        }

        return subcategoriesIDs;
    }

    boolean dataToProduct(MercadonaCategoryDetail.Product productData)
    {
        try{
            Price priceInstructions = productData.price_instructions();

            if(Objects.isNull(priceInstructions.unit_price()))  //Not valid
            {
                return false;
            }

            String thumbnail = productData.thumbnail();
        
            Product product = new Product(  //Data translated to a new Product
                "Merc_" + productData.id(), //In the future there might be different origins/brands for the products
                productData.display_name(),
                thumbnail.substring(0, thumbnail.length()-21),  //Deletes ?fit=crop&h=300&w=300 to get the full image
                priceInstructions.size_format(),
                priceInstructions.unit_size(),
                new BigDecimal(priceInstructions.unit_price()),
                Objects.isNull(priceInstructions.previous_unit_price()) ?  new BigDecimal(priceInstructions.unit_price()) : new BigDecimal(priceInstructions.previous_unit_price())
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
