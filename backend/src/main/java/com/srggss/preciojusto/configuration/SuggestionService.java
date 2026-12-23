package com.srggss.preciojusto.configuration;

import org.springframework.stereotype.Service;

import com.srggss.preciojusto.configuration.SuggestionController.Suggestion;
import com.srggss.preciojusto.game.DateProvider;
import com.srggss.preciojusto.suggestionEntry.SuggestionEntry;
import com.srggss.preciojusto.suggestionEntry.SuggestionEntryRepository;

@Service
public class SuggestionService {

    public final SuggestionEntryRepository repository;
    private final DateProvider dateProvider;

    public SuggestionService(SuggestionEntryRepository repository, DateProvider dateProvider)
    {
        this.repository = repository;
        this.dateProvider = dateProvider;
    }
    
    public void saveSuggestion(Suggestion sugestion)
    {
        SuggestionEntry suggestionEntry = new SuggestionEntry(sugestion.suggestion(), sugestion.email(), dateProvider.getToday());
        repository.save(suggestionEntry);
    }

}
