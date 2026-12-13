package com.srggss.preciojusto.importer.mercadona;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)   // ignora campos no declarados
public record MercadonaCategoryDetail(
        List<Section> categories
) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Section(List<Product> products) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Product(String id, String display_name, String thumbnail, Price price_instructions) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Price(BigDecimal unit_size, String size_format, String unit_price, String previous_unit_price) {}
}