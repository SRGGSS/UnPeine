package com.srggss.preciojusto.savedGames;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "guessdata",
    uniqueConstraints = @UniqueConstraint(columnNames = {"game_id", "guess_number"})
)
public class GuessDataEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_id", nullable = false)
    private SavedGamesEntry savedGame;

    @Column(name = "guess_number", nullable = false)
    private Integer guessNumber;

    @Column(name = "correct_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal correctPrice;

    @Column(name = "guessed_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal guessedPrice;

    @Column(name = "score", nullable = false)
    private Integer score;

    public GuessDataEntry() { }

    public GuessDataEntry(Integer guessNumber, BigDecimal correctPrice, BigDecimal guessedPrice, Integer score) {
        this.guessNumber = guessNumber;
        this.correctPrice = correctPrice;
        this.guessedPrice = guessedPrice;
        this.score = score;
    }

    public SavedGamesEntry getSavedGame() {
        return savedGame;
    }

    public void setSavedGame(SavedGamesEntry savedGame) {
        this.savedGame = savedGame;
    }

    public Integer getGuessNumber() {
        return guessNumber;
    }

    public BigDecimal getCorrectPrice() {
        return correctPrice;
    }

    public BigDecimal getGuessedPrice() {
        return guessedPrice;
    }

    public Integer getScore() {
        return score;
    }
}