package com.srggss.preciojusto.configuration;

import org.springframework.stereotype.Service;

import com.srggss.preciojusto.configuration.SugerenciaController.Suggestion;
import com.srggss.preciojusto.game.DateProvider;
import com.srggss.preciojusto.suggestionEntry.SuggestionEntry;
import com.srggss.preciojusto.suggestionEntry.SuggestionEntryRepository;

@Service
public class SugerenciaService {

    public final SuggestionEntryRepository repository;
    private final DateProvider dateProvider;

    public SugerenciaService(SuggestionEntryRepository repository, DateProvider dateProvider)
    {
        this.repository = repository;
        this.dateProvider = dateProvider;
    }
    
    public void sendSuggestion(Suggestion sugestion) //Devuelve true si se ha enviado correctamente, false de lo contrario
    {
        SuggestionEntry suggestionEntry = new SuggestionEntry(sugestion.suggestion(), sugestion.email(), dateProvider.getToday());
        repository.save(suggestionEntry);
    }

}
