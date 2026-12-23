package com.srggss.preciojusto.configuration;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public String checkHealth() //Keeps Render active, checkHealth is called by UptimeRobot every 5 minutes to keep the servers up 
    {
        return "ok";
    }
}
