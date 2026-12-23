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
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository.ScoreRanges;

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
    
    public DailyProductResponse getDailyProducts()
    {

        LocalDate epoch = LocalDate.of(2025, 1, 1);
        LocalDate now = dateProvider.getToday();

        int dayIndex = Math.toIntExact(ChronoUnit.DAYS.between(epoch, now));    //Days between epoch and today, to acces today's products 

        long tablesize = productRepository.count();

        List<ProductResponse> products = new ArrayList<ProductResponse>();

        for(int i = 0; i<5; i++)
        {
            int index = (int) ((dayIndex*991 + (i*197))%tablesize);  //Multiplication to avoid consecutiveness
            Product p = productRepository.findProductbyIndex(index);
            ProductResponse productResponse = new ProductResponse(p.getId(), p.getName(), p.getImage(), p.getUnit(), p.getAmount());
            products.add(productResponse);
        }
        
        return new DailyProductResponse(products);
    }

    @Transactional
    public SavedScoreResponse saveScore(ScoreRequest scoreRequest)
    {
        LocalDate now = dateProvider.getToday();

        SavedGamesEntry gameEntry = savedGameRepository.findById(scoreRequest.uuid()).orElse(null);


        //Obtains the product's ID
        DailyProductResponse todaysProducts = getDailyProducts();
        String productID = "";

        if(gameEntry != null && !gameEntry.getDate().equals(now))
        {
            throw new ResponseStatusException(HttpStatus.CONFLICT); //uuid is outdated
        }

        if(gameEntry == null)   //uuid is new, and thus has no SavedGameEntry attached 
        {
            gameEntry = new  SavedGamesEntry(scoreRequest.uuid(), 0, now);

            productID = todaysProducts.products().get(0).id(); //The first product's ID
        }
        else
        {
            int index = gameEntry.getGuesses().size();  //The step it's currently in

            if(index>4) //User has finished the daily game
            {
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            }

            productID = todaysProducts.products().get(index).id(); //The id of the next product
        }


        //Obtains score and correct price
        GuessRequest guessRequest = new GuessRequest(productID, scoreRequest.guessedPrice());
        GuessResponse guessResponse = guessService.checkResponse(guessRequest);



        //Creates a new GuessDataEntry
        GuessDataEntry guess = new GuessDataEntry(
            gameEntry.getGuesses().size(), 
            guessResponse.correctPrice(), 
            scoreRequest.guessedPrice(), 
            guessResponse.score()
        );
        guess.setSavedGame(gameEntry);


        //Updates Score and GessDataEntry list 
        gameEntry.setNewGuess(guessResponse.score(), guess);
        savedGameRepository.save(gameEntry);


        if(gameEntry.getGuesses().size()>4) //User just finished the daily game
        {
            ScoresEntry scoresEntry = new ScoresEntry(now, gameEntry.getScore());
            scoresEntryRepository.save(scoresEntry);
            
            int position = leaderboardRepository.getPosition(gameEntry.getScore(), dateProvider.getToday(), dateProvider.getTime()) + 1;    //Obtains and sends leaderboard position
            return new SavedScoreResponse(guessResponse.correctPrice(), guessResponse.score(), position);
        }
        else
        {
            return new SavedScoreResponse(guessResponse.correctPrice(), guessResponse.score(), -1); //Returns response with position set as -1, since the game has yet to be completed
        }
    }


    public DistributionDTO getDistribution()
    {

        LocalDate now = dateProvider.getToday();
        int[] ranksArray = {0,0,0,0,0,0,0,0,0,0};   //Every rank initially set to 0
        List<ScoreRanges> ranges = scoresEntryRepository.getRanges(now);

        for(int i = 0; i<ranges.size() ; i++)    //Changes non-empty ranks to corresponding amount
        {
            ScoreRanges p = ranges.get(i); 
            ranksArray[p.getRange()] = p.getAmount();
        }

        return new DistributionDTO(ranksArray);
    }

}
