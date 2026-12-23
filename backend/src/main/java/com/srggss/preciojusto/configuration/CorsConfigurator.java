package com.srggss.preciojusto.configuration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfigurator implements WebMvcConfigurer{  //CORS configuration

      @Value("${frontend.url}")
      private String frontendUrl;

      @Override
      public void addCorsMappings(CorsRegistry registry) {
            registry.addMapping("/**").allowedOrigins(frontendUrl).allowedMethods("POST", "GET");     //Allows communication between frontend and backend
	}
}
