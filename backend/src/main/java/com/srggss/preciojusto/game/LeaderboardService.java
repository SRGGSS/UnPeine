package com.srggss.preciojusto.game;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.server.ResponseStatusException;

import com.srggss.preciojusto.game.LeaderboardController.DataResponse;
import com.srggss.preciojusto.game.LeaderboardController.GuessData;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRankedResponse;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRequest;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryResponse;
import com.srggss.preciojusto.leaderboardEntry.LeaderboardEntry;
import com.srggss.preciojusto.leaderboardEntry.LeaderboardEntryRepository;
import com.srggss.preciojusto.savedGames.GuessDataEntry;
import com.srggss.preciojusto.savedGames.SavedGameRepository;
import com.srggss.preciojusto.savedGames.SavedGamesEntry;
import com.srggss.preciojusto.scoresEntry.ScoresEntryRepository;


@Service
public class LeaderboardService {

    private final LeaderboardEntryRepository leaderboardRepository;
    private final ScoresEntryRepository scoresEntryRepository;
    private final SavedGameRepository savedGameRepository;
    private final DateProvider dateProvider;

    public LeaderboardService(LeaderboardEntryRepository leaderboardRepository, DateProvider dateProvider, SavedGameRepository savedGameRepository, ScoresEntryRepository scoresEntryRepository) {
        this.leaderboardRepository = leaderboardRepository;
        this.dateProvider = dateProvider;
        this.savedGameRepository = savedGameRepository;
        this.scoresEntryRepository = scoresEntryRepository;
    }

    public List<LeaderboardEntryResponse> getTop10()
    {
        List<LeaderboardEntry> lista = leaderboardRepository.getTopX(10, dateProvider.getToday());
        List<LeaderboardEntryResponse> leaderboard = new ArrayList<LeaderboardEntryResponse>();
        for(int i = 0; i<lista.size(); i++)
        {
            LeaderboardEntry entry = lista.get(i);
            leaderboard.add(new LeaderboardEntryResponse(entry.getScore(), entry.getName(), entry.getID()));
        }
        return leaderboard;
    }


    public int saveTodaysGame(LeaderboardEntryRequest leaderboardEntryRequest)
    {
        SavedGamesEntry gameEntry = savedGameRepository.findById(leaderboardEntryRequest.uuid()).orElse(null);

        if(gameEntry == null || gameEntry.getGuesses().size()<5)
        {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }

        LeaderboardEntry entry = new LeaderboardEntry(dateProvider.getToday(), dateProvider.getTime(), gameEntry.getScore(), leaderboardEntryRequest.name(), leaderboardEntryRequest.uuid());

        leaderboardRepository.save(entry);

        return entry.getID();
    }

    public Integer playersBelow(Integer puntuacion)
    {
        return scoresEntryRepository.getPlayerBelow(puntuacion, dateProvider.getToday());
    }

    public DataResponse getData(UUID uuid)
    {
        List<GuessData> lista = new ArrayList<>();

        SavedGamesEntry  savedGamesEntry = savedGameRepository.findById(uuid).orElse(null); //Debería responder con 404

        if(savedGamesEntry == null || !savedGamesEntry.getDate().equals(dateProvider.getToday()))
        {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        Integer leaderboardEntryID = leaderboardRepository.getEntryid(uuid);

        List<GuessDataEntry> guessDataEntries = savedGamesEntry.getGuesses();

        for(int i = 0; i< guessDataEntries.size(); i++)
        {
            GuessDataEntry entry = guessDataEntries.get(i);
            lista.add(new GuessData(entry.getCorrectPrice(), entry.getGuessedPrice(), entry.getScore()));
        }

        return new DataResponse(lista, leaderboardEntryID);
    }

    public UUID  genUUID()
    {
        UUID uuid = UUID.randomUUID();
        SavedGamesEntry  savedGamesEntry = new SavedGamesEntry(uuid, 0, dateProvider.getToday());
        savedGameRepository.save(savedGamesEntry);
        return uuid;
    }
}
