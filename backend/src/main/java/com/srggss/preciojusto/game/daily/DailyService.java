package com.srggss.preciojusto.game.daily;


import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.srggss.preciojusto.game.DateProvider;
import com.srggss.preciojusto.game.daily.DailyController.DailyProductResponse;
import com.srggss.preciojusto.game.daily.DailyController.DistributionDTO;
import com.srggss.preciojusto.game.daily.DailyController.ScoreDTO;
import com.srggss.preciojusto.game.endless.EndlessController.ProductResponse;
import com.srggss.preciojusto.product.Product;
import com.srggss.preciojusto.product.ProductRepository;
import com.srggss.preciojusto.scoresEntry.ScoresEntry;
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository;
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository.RangoPuntuacionProjection;

@Service
public class DailyService {
    
    private final ProductRepository productRepository;
    private final DateProvider dateProvider;
    private final ScoresEntryRepository scoresEntryRepository;

    public DailyService(ProductRepository productRepository, DateProvider dateProvider, ScoresEntryRepository scoresEntryRepository) {
        this.productRepository = productRepository;
        this.dateProvider = dateProvider;
        this.scoresEntryRepository = scoresEntryRepository;
    }


    
    public DailyProductResponse getRandomProducts()
    {

        LocalDate epoch = LocalDate.of(2025, 1, 1);
        LocalDate now = dateProvider.getToday();

        int Dia = Math.toIntExact(ChronoUnit.DAYS.between(epoch, now));    //Dias entre estos, de manera que (con la base de datos) se pueden saber los articulos de un dia

        long tablesize = productRepository.count();

        List<ProductResponse> productos = new ArrayList<ProductResponse>();

        for(int i = 0; i<5; i++)
        {
            int index = (int) ((Dia*991 + (i*197))%tablesize);  //Se multiplica dia también para que no sean consecutivos
            Product p = productRepository.findProductbyIndex(index);
            ProductResponse productResponse = new ProductResponse(p.getId(), p.getName(), p.getImage(), p.getUnit(), p.getAmount());
            productos.add(productResponse);
        }
        

        DailyProductResponse dailyproductResponse = new DailyProductResponse(productos);
        return dailyproductResponse;
    }

    public void saveScore(ScoreDTO score)
    {
        LocalDate now = dateProvider.getToday();
        ScoresEntry scoresEntry = new ScoresEntry(now, score.score());
        scoresEntryRepository.save(scoresEntry);
    }

    public DistributionDTO getDistribution()
    {

        LocalDate now = dateProvider.getToday();
        int[] ranksArray = {0,0,0,0,0,0,0,0,0,0};
        List<RangoPuntuacionProjection> r = scoresEntryRepository.contarPorRangos(now);

        for(int i = 0; i<r.size() ; i++)
        {
            RangoPuntuacionProjection p = r.get(i);
            ranksArray[p.getRango()] = p.getCantidad();
        }

        return new DistributionDTO(ranksArray);
    }

}
