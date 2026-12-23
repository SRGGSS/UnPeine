package com.srggss.preciojusto.scoresEntry;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


public interface ScoresEntryRepository extends JpaRepository<ScoresEntry, Integer> {

    public interface ScoreRanges { Integer getRank(); Integer getAmount();}
    
    @Query(value = "SELECT LEAST(score / 250, 9) AS range,  COUNT(*)::int AS cantidad FROM scores WHERE scores_date = :date GROUP BY range ORDER BY range ASC", nativeQuery = true)
    List<ScoreRanges> getRanges(@Param("date") LocalDate date);

    @Query(value = "SELECT COUNT(*) AS amount FROM scores WHERE score <= :score AND scores_date = :date", nativeQuery = true)
    Integer getPlayerBelow(@Param("score") int score,@Param("date") LocalDate date);
}
