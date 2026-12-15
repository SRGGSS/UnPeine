package com.srggss.preciojusto.configuration;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public String checkHealth() //Para mantener Render activo, se llama con UptimeRobot cada 5 minutos
    {
        return "ok";
    }
}
