package com.srggss.preciojusto.importer.mercadona;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)   // ignora campos no declarados
public record MercadonaCategoryTree(
        List<TopCategory> results
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TopCategory(int id, String name, List<SubCategory> categories) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record SubCategory(int id, String name) {}
}