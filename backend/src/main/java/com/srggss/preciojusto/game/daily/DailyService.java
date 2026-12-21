package com.srggss.preciojusto.game.daily;


import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.srggss.preciojusto.game.DateProvider;
import com.srggss.preciojusto.game.GuessService;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRankedResponse;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRequest;
import com.srggss.preciojusto.game.LeaderboardService;
import com.srggss.preciojusto.game.GuessController.GuessRequest;
import com.srggss.preciojusto.game.GuessController.GuessResponse;
import com.srggss.preciojusto.game.daily.DailyController.DailyProductResponse;
import com.srggss.preciojusto.game.daily.DailyController.DistributionDTO;
import com.srggss.preciojusto.game.daily.DailyController.ScoreRequest;
import com.srggss.preciojusto.game.endless.EndlessController.ProductResponse;
import com.srggss.preciojusto.leaderboardEntry.LeaderboardEntryRepository;
import com.srggss.preciojusto.product.Product;
import com.srggss.preciojusto.product.ProductRepository;
import com.srggss.preciojusto.savedGames.GuessDataEntry;
import com.srggss.preciojusto.savedGames.SavedGameRepository;
import com.srggss.preciojusto.savedGames.SavedGamesEntry;
import com.srggss.preciojusto.scoresEntry.ScoresEntry;
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository;
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository.RangoPuntuacionProjection;

import jakarta.transaction.Transactional;

@Service
public class DailyService {
    
    private final ProductRepository productRepository;
    private final DateProvider dateProvider;
    private final ScoresEntryRepository scoresEntryRepository;
    private final SavedGameRepository savedGameRepository;
    private final GuessService guessService;
    private final LeaderboardEntryRepository leaderboardRepository;

    public DailyService(ProductRepository productRepository, DateProvider dateProvider, ScoresEntryRepository scoresEntryRepository, SavedGameRepository savedGameRepository, GuessService guessService, LeaderboardEntryRepository leaderboardRepository) {
        this.productRepository = productRepository;
        this.dateProvider = dateProvider;
        this.scoresEntryRepository = scoresEntryRepository;
        this.savedGameRepository = savedGameRepository;
        this.guessService = guessService;
        this.leaderboardRepository = leaderboardRepository;
    }


    public record SavedScoreResponse(BigDecimal correctPrice, int score, int position) {}

    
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

    @Transactional
    public SavedScoreResponse saveScore(ScoreRequest scoreRequest)
    {
        LocalDate now = dateProvider.getToday();

        SavedGamesEntry gameEntry = savedGameRepository.findById(scoreRequest.uuid()).orElse(null); //No utilizo getGameEntry() porque así diferencio entre gameEntry nula o gameEntry desactualizada


        //Se obtiene el id del producto adivinado
        DailyProductResponse todaysProducts = getRandomProducts();
        String productID = "";

        if(gameEntry != null && !gameEntry.getDate().equals(now))
        {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }

        if(gameEntry == null)
        {
            gameEntry = new  SavedGamesEntry(scoreRequest.uuid(), 0, now); //Se crea uno nuevo, vacio

            productID = todaysProducts.productos().get(0).id(); //El primer producto
        }
        else
        {
            int indice = gameEntry.getGuesses().size();

            if(indice>4)
            {
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            }

            productID = todaysProducts.productos().get(indice).id(); //El último indice del último producto registrado + 1
        }


        //Se obtiene la puntuación y precio correcto
        GuessRequest guessRequest = new GuessRequest(productID, scoreRequest.guessedPrice());
        GuessResponse guessResponse = guessService.checkResponse(guessRequest);





        //Se crea el nuevo DataEntry
        GuessDataEntry guess = new GuessDataEntry(
            gameEntry.getGuesses().size(), 
            guessResponse.correctPrice(), 
            scoreRequest.guessedPrice(), 
            guessResponse.score()
        );
        guess.setSavedGame(gameEntry);


       
        gameEntry.setNewGuess(guessResponse.score(), guess);   //Se actualiza la puntuación y agrega el guess
        




        //Se guarda GameEntry
        savedGameRepository.save(gameEntry);


        if(gameEntry.getGuesses().size()>4)
        {
            ScoresEntry scoresEntry = new ScoresEntry(now, gameEntry.getScore());
            scoresEntryRepository.save(scoresEntry);
            
            int posicion = leaderboardRepository.getPosition(gameEntry.getScore(), dateProvider.getToday(), dateProvider.getTime()) + 1;

            return new SavedScoreResponse(guessResponse.correctPrice(), guessResponse.score(), posicion);
        }
        else
        {
            return new SavedScoreResponse(guessResponse.correctPrice(), guessResponse.score(), -1); //id y position como -1, solo se les da valor si es el último producto del dia
        }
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
