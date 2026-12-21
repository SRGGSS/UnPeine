package com.srggss.preciojusto.savedGames;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


public interface SavedGameRepository extends JpaRepository<SavedGamesEntry, UUID> { 

    @Query(value  = "SELECT * FROM savedgames WHERE dailygame_uuid = :uuid AND dailygame_date = :localDate", nativeQuery = true)
    SavedGamesEntry getGameEntry(@Param("uuid") UUID uuid, @Param("localDate") LocalDate localDate);
}

