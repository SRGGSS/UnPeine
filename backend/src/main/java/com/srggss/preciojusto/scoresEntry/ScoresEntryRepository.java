package com.srggss.preciojusto.scoresEntry;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


public interface ScoresEntryRepository extends JpaRepository<ScoresEntry, Integer> {

    public interface RangoPuntuacionProjection { Integer getRango(); Integer getCantidad();}
    
    @Query(value = """
    SELECT 
        LEAST(score / 250, 9) AS rango, 
        COUNT(*)::int AS cantidad
    FROM scores
    WHERE scores_date = :fecha
    GROUP BY rango
    ORDER BY rango ASC
    """, nativeQuery = true)
    List<RangoPuntuacionProjection> contarPorRangos(@Param("fecha") LocalDate fecha);
}
