package com.srggss.preciojusto.game;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRankedResponse;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryRequest;
import com.srggss.preciojusto.game.LeaderboardController.LeaderboardEntryResponse;
import com.srggss.preciojusto.game.LeaderboardController.UpdateNameRequest;
import com.srggss.preciojusto.leaderboardEntry.LeaderboardEntry;
import com.srggss.preciojusto.leaderboardEntry.LeaderboardEntryRepository;

import jakarta.validation.Valid;

@Service
public class LeaderboardService {

    private final LeaderboardEntryRepository leaderboardRepository;
    private final DateProvider dateProvider;

    public LeaderboardService(LeaderboardEntryRepository leaderboardRepository, DateProvider dateProvider) {
        this.leaderboardRepository = leaderboardRepository;
        this.dateProvider = dateProvider;
    }

    public List<LeaderboardEntryResponse> getTop10()
    {
        List<LeaderboardEntry> lista = leaderboardRepository.getTopX(10, dateProvider.getToday());
        List<LeaderboardEntryResponse> leaderboard = new ArrayList<LeaderboardEntryResponse>();
        for(int i = 0; i<lista.size(); i++)
        {
            LeaderboardEntry entry = lista.get(i);
            leaderboard.add(new LeaderboardEntryResponse(entry.getScore(), entry.getName(), entry.getDurationSeconds(), entry.getID()));
        }
        return leaderboard;
    }


    public LeaderboardEntryRankedResponse saveTodaysGame(LeaderboardEntryRequest leaderboardEntryRequest)
    {
        LeaderboardEntry entry = new LeaderboardEntry(dateProvider.getToday(), leaderboardEntryRequest.score(), leaderboardEntryRequest.name(), leaderboardEntryRequest.durationSeconds());

        leaderboardRepository.save(entry);

        int entryID = entry.getID();

        int posicion = leaderboardRepository.getPosition(entryID, entry.getDate());

        return new LeaderboardEntryRankedResponse(entryID, posicion);
    }

    public void updateName(UpdateNameRequest updateNameRequest)
    {
        leaderboardRepository.updateName(updateNameRequest.id(), updateNameRequest.name());
    }

    public Integer playersBelow(Integer puntuacion)
    {
        return leaderboardRepository.getPlayerBelow(puntuacion, dateProvider.getToday());
    }
}
