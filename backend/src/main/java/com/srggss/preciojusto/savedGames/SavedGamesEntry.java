package com.srggss.preciojusto.savedGames;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity // "Esta clase representa una tabla en la BD"
@Table(name = "savedgames")
public class SavedGamesEntry {

    @Id
    @Column(name = "dailygame_uuid")
    private UUID id;

    @Column(name = "dailygame_score")
    private Integer score;

    @Column(name = "dailygame_date")
    private LocalDate date;

     @OneToMany(mappedBy = "savedGame", cascade = CascadeType.ALL) @OrderBy(value = "guessNumber")
    private List<GuessDataEntry> guesses = new ArrayList<>();

    protected  SavedGamesEntry() {}

    public SavedGamesEntry(UUID id, Integer score, LocalDate date)
    {
        this.id = id;
        this.score = score;
        this.date = date;
    }

    public Integer getScore()
    {
        return score;
    }

    public LocalDate getDate()
    {
        return date;
    }

    public List<GuessDataEntry> getGuesses()
    {
        return guesses;
    }

    public void setNewGuess(int score, GuessDataEntry guessDataEntry)
    {
        this.score += score;
        guesses.add(guessDataEntry);
    }
    
}
