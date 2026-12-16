package com.srggss.preciojusto.suggestionEntry;

import java.time.LocalDate;


import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "suggestions")
public class SuggestionEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "suggestion_id")
    private Integer id;

    @Column(name = "suggestion_text", nullable = false, length = 300)
    private String text;

    @Column(name = "suggestion_mail")
    private String mail;

    @Column(name = "suggestion_date", nullable = false)
    private LocalDate date;


    protected SuggestionEntry() {}

    public SuggestionEntry(String text, String mail, LocalDate date) 
    {
        this.text = text;
        this.mail = mail;
        this.date = date;
    }

    public String getText()
    {
        return text;
    }

    public String getMail()
    {
        return mail;
    }

}
