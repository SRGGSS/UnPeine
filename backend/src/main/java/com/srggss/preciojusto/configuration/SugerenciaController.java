package com.srggss.preciojusto.configuration;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.hibernate.validator.constraints.Length;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import jakarta.annotation.Nullable;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api")
public class SugerenciaController {

    private final Map<String, Integer> sugerenciasHechas = new ConcurrentHashMap<>();    //Limitar cantidad por IP para evitar que bots puedan llenar la base de datos

    private static final Logger log = LoggerFactory.getLogger(SugerenciaController.class);

    public record Suggestion(@Size(min = 1, max = 300) @NotBlank String suggestion,@Nullable @Email @Size(max = 254) String email,@Nullable String urgencia) {}

    public final SugerenciaService service;

    public SugerenciaController(SugerenciaService sugerenciaService)
    {
        this.service = sugerenciaService;
    }
    
    @PostMapping("/suggest")
    public ResponseEntity<Void> sendSuggestion(@Valid @RequestBody Suggestion sugestion, HttpServletRequest request)
    {
        if(sugestion.urgencia != null && sugestion.urgencia().length()>0) 
        {
            return ResponseEntity.status(HttpStatus.CREATED).build();
        }

        String ipAddress = request.getHeader("CF-Connecting-IP");
        if(ipAddress==null)
        {
            ipAddress = request.getRemoteAddr();
        }
        

        Integer thisIpsCount = sugerenciasHechas.merge(ipAddress, 1, Integer::sum);

        if (thisIpsCount > 3) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
        }

        sugerenciasHechas.put(ipAddress, thisIpsCount);



        service.sendSuggestion(sugestion);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @Scheduled(fixedRate = 600000)
    public void EmptyIpMap()    //Vacía mapa de IPs cada 10 minutos
    {
        sugerenciasHechas.clear();
    }

}
