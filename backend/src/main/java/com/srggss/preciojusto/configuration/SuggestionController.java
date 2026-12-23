package com.srggss.preciojusto.configuration;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.annotation.Nullable;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api")
public class SuggestionController {

    private final Map<String, Integer> suggestionsSent = new ConcurrentHashMap<>();    //Limits suggestions per IP to avoid botted spam

    private final AtomicInteger suggestionCount = new AtomicInteger(0);     //Global limit, resets every 10 minutes

    public record Suggestion(@Size(min = 1, max = 300) @NotBlank String suggestion,@Nullable @Email @Size(max = 254) String email,@Nullable String urgency) {}

    public final SuggestionService service;

    public SuggestionController(SuggestionService sugerenciaService)
    {
        this.service = sugerenciaService;
    }
    
    @PostMapping("/suggest")
    public ResponseEntity<Void> sendSuggestion(@Valid @RequestBody Suggestion sugestion, HttpServletRequest request)
    {
        if(sugestion.urgency != null && sugestion.urgency().length()>0)     //Urgency is a honeypot field, it's input can't be seen by users, any value sent is suspicious
        {
            return ResponseEntity.status(HttpStatus.CREATED).build();   //Fake ok to avoid alerting the bots
        }

        String ipAddress = request.getHeader("CF-Connecting-IP");   //To avoid gettting the proxy's IP

        if(ipAddress==null)
        {
            ipAddress = request.getRemoteAddr();
        }
        

        Integer thisIpsCount = suggestionsSent.merge(ipAddress, 1, Integer::sum);

        if (thisIpsCount > 3 || suggestionCount.incrementAndGet()>100) {    //Over 3 sugestions from the same IP in less than 10 minutes or 100 suggestions total return TOO_MANY_REQUESTS
            suggestionCount.decrementAndGet();
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
        }

        suggestionsSent.put(ipAddress, thisIpsCount);


        service.saveSuggestion(sugestion);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @Scheduled(fixedRate = 600000)
    public void ResetLimits()    //Empties out the suggestions map and resets the global count
    {
        suggestionsSent.clear();
        suggestionCount.set(0);
    }

}
