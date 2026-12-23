package com.srggss.preciojusto.importer;


import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.srggss.preciojusto.importer.mercadona.MercadonaImporter;
import com.srggss.preciojusto.product.ProductRepository;

import java.util.concurrent.atomic.AtomicBoolean;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@EnableScheduling
@EnableAsync
@Component
public class ImportScheduler {

    private final MercadonaImporter mercadonaImporter;
    private final ProductRepository productRepository;

    private static final Logger log = LoggerFactory.getLogger(ImportScheduler.class);

    private AtomicBoolean importing = new AtomicBoolean(false); //Por si está importando y pasan a las 00:00 del lunes

    public ImportScheduler(MercadonaImporter mercadonaImporter, ProductRepository productRepository)
    {
        this.mercadonaImporter = mercadonaImporter;
        this.productRepository = productRepository;
    }

    @Async  //In the background
    @EventListener(ApplicationReadyEvent.class)
    public void initialImport() //As soon as the Application boots up
    {

        if(productRepository.count()==0)    //Only Import if table is empty
        {
            importProducts();
        }
    }

    @Scheduled(cron = "0 0 0 ? * MON", zone = "Europe/Madrid") //Run at 00:00:00 every monday
    public void scheduledImport()
    {
        importProducts();   
    }

    public void importProducts()
    {
        if(importing.compareAndSet(false, true))    //To avoid it being run twice at the same time
        {
            try
            {
                log.info("Comienza la importación de productos");
                mercadonaImporter.importProducts();
                log.info("Importación acabada " + productRepository.count() + " productos");
            }
            finally
            {
                importing.set(false);
            }
        }
    }
}
