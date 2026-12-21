package com.srggss.preciojusto.leaderboardEntry;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, Integer> {
    
    @Query(value = "SELECT * FROM leaderboard WHERE chall_date = :date ORDER BY chall_score DESC, chall_time ASC LIMIT :x", nativeQuery = true)
    List<LeaderboardEntry> getTopX(@Param("x") int x,@Param("date") LocalDate date);

    @Query(value = "SELECT COUNT(*) AS amount FROM leaderboard WHERE chall_date = :date AND ((chall_score >= :score) OR (chall_score = :score AND chall_time < :time))", nativeQuery = true)
    Integer getPosition(@Param("score") int score,@Param("date") LocalDate date, @Param("time") LocalTime time);

    @Query(value = "SELECT chall_id FROM leaderboard WHERE chall_uuid = :uuid", nativeQuery = true)
    Integer getEntryid(@Param("uuid") UUID uuid);



}
