package com.srggss.preciojusto.game;

import java.time.LocalDate;
import java.time.ZoneId;

import org.springframework.stereotype.Component;

@Component  
public class DateProvider {

    public LocalDate getToday()   //Componente del que se accederá siempre a la fecha
    {
        return LocalDate.now(ZoneId.of("Europe/Madrid"));
    }

}
