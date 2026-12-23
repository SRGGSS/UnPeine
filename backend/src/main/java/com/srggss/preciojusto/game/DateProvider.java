package com.srggss.preciojusto.game;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import org.springframework.stereotype.Component;

@Component  
public class DateProvider {

    public LocalDate getToday()   //Madrid timezone's Date
    {
        return LocalDate.now(ZoneId.of("Europe/Madrid"));
    }

    public LocalTime getTime()   //Madrid timezone's Time
    {
        return LocalTime.now(ZoneId.of("Europe/Madrid"));
    }

}
