package com.srggss.preciojusto.leaderboardEntry;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.transaction.Transactional;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, Integer> {
    
    @Query(value = "SELECT * FROM leaderboard WHERE chall_date = :date ORDER BY chall_score DESC, chall_duration_seconds ASC LIMIT :x", nativeQuery = true)
    List<LeaderboardEntry> getTopX(@Param("x") int x,@Param("date") LocalDate date);

    @Query(value = "SELECT posicion FROM (SELECT chall_id, ROW_NUMBER() OVER (ORDER BY chall_score DESC, chall_duration_seconds ASC) AS posicion FROM leaderboard WHERE chall_date = :date) AS ranking WHERE chall_id = :id", nativeQuery = true)
    Integer getPosition(@Param("id") int id,@Param("date") LocalDate date); //Posición exacta, si hay empate en puntuación se desempata con duración

    @Query(value = "SELECT COUNT(*) AS amount FROM leaderboard WHERE chall_score <= :score AND chall_date = :date", nativeQuery = true)
    Integer getPlayerBelow(@Param("score") int score,@Param("date") LocalDate date);  //No exacto, ya que no toma en cuenta la duración, solo para percentil

    @Modifying
    @Transactional
    @Query(value = "UPDATE leaderboard SET chall_name = :name WHERE chall_id = :id AND chall_name = 'Anónimo'", nativeQuery = true)    //Actualiza el nombre, a futuro cambiar sistema, ya que lo puede hacer caulquiera
    int updateName(@Param("id") int id, @Param("name") @NotBlank @Size(max = 30) String name);



}
