package com.srggss.preciojusto.product;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity // "Esta clase representa una tabla en la BD"
@Table(name = "product")
public class Product {
    
    @Id
    @Column(name = "p_id")
    private String id;

    @Column(name = "p_name", nullable = false)
    private String name;

    @Column(name = "p_image")
    private String image;

    @Column(name = "p_unit")
    private String unit;

    @Column(name = "p_amount", precision = 8, scale = 3)
    private BigDecimal amount;

    @Column(name = "p_price", precision = 8, scale = 3, nullable = false)
    private BigDecimal price;

    @Column(name = "p_old_price", precision = 8, scale = 3)
    private BigDecimal oldPrice;

    protected Product() {}

    public Product(String id, String name, String image,String unit, BigDecimal amount, BigDecimal price, BigDecimal oldPrice) 
    {
        this.id = id;
        this.name = name;
        this.image = image;
        this.unit = unit;
        this.amount = amount;
        this.price = price;
        this.oldPrice = oldPrice;
    }

    public String getId()
    {
        return id;
    }

    public String getName()
    {
        return name;
    }

    public String getImage()
    {
        return image;
    }

    public String getUnit()
    {
        return unit;
    }

    public BigDecimal getAmount()
    {
        return amount;
    }

    public BigDecimal getPrice()
    {
        return price;
    }

    public BigDecimal getOldPrice()
    {
        return oldPrice;
    }

    public void setPrice(BigDecimal newPrice, BigDecimal newOldPrice)
    {
        price = newPrice;
        oldPrice = newOldPrice;
    }
}
