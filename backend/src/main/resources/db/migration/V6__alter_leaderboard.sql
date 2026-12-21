ALTER TABLE leaderboard 
DROP COLUMN chall_duration_seconds,
ADD COLUMN chall_uuid UUID UNIQUE,
ADD COLUMN chall_time TIME NOT NULL,
ADD CONSTRAINT leaderboard_savedgame
    FOREIGN KEY (chall_uuid)
    REFERENCES savedgames(dailygame_uuid);