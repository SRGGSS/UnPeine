package com.srggss.preciojusto.scoresEntry;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity // "Esta clase representa una tabla en la BD"
@Table(name = "scores")
public class ScoresEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "scores_id")
    private Integer id;

    @Column(name = "scores_date", nullable = false)
    private LocalDate date;

    @Column(name = "score", nullable = false)
    private int score;


    protected ScoresEntry() {}

    public ScoresEntry(LocalDate date, int score) 
    {
        this.date = date;
        this.score = score;
    }

    public LocalDate getDate()
    {
        return date;
    }

    public int getScore()
    {
        return score;
    }

}
