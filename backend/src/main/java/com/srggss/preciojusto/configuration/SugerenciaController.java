package com.srggss.preciojusto.configuration;

import org.hibernate.validator.constraints.Length;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.srggss.preciojusto.suggestionEntry.SuggestionEntry;

import jakarta.annotation.Nullable;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api")
public class SugerenciaController {

    public record Suggestion(@Size(min = 1, max = 300) String suggestion,@Nullable @Email @Size(max = 254) String email) {}

    public final SugerenciaService service;

    public SugerenciaController(SugerenciaService sugerenciaService)
    {
        this.service = sugerenciaService;
    }
    
    @PostMapping("/suggest")
    public ResponseEntity<Void> sendSuggestion(@Valid @RequestBody Suggestion sugestion) //Devuelve true si se ha enviado correctamente, false de lo contrario
    {
        service.sendSuggestion(sugestion);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

}
