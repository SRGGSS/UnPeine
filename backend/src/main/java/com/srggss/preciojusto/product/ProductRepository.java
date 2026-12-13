package com.srggss.preciojusto.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


public interface ProductRepository extends JpaRepository<Product, String> { 

    @Query(value = "SELECT * FROM product ORDER BY random() LIMIT 1", nativeQuery = true)
    Product findRandomProduct();

    @Query(value = "SELECT * FROM product ORDER BY p_id LIMIT 1 OFFSET :index", nativeQuery = true)
    Product findProductbyIndex(@Param("index") int index);
}
