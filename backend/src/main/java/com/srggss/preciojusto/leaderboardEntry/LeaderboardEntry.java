package com.srggss.preciojusto.leaderboardEntry;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity // "Esta clase representa una tabla en la BD"
@Table(name = "leaderboard")
public class LeaderboardEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "chall_id")
    private Integer id;

    @Column(name = "chall_date", nullable = false)
    private LocalDate date;

    @Column(name = "chall_score", nullable = false)
    private int score;

    @Column(name = "chall_name", nullable = false, length = 30)
    private String name;
    
    @Column(name = "chall_duration_seconds", nullable = false)
    private int durationSeconds;


    protected LeaderboardEntry() {}

    public LeaderboardEntry(LocalDate date, int score, String name, int durationSeconds) 
    {
        this.date = date;
        this.score = score;
        this.name = name;
        this.durationSeconds = durationSeconds;
    }

    public LocalDate getDate()
    {
        return date;
    }

    public int getScore()
    {
        return score;
    }

    public String getName()
    {
        return name;
    }

    public Integer getID()
    {
        return id;
    }

    public int getDurationSeconds()
    {
        return durationSeconds;
    }

}
