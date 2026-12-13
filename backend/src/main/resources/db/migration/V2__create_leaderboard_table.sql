CREATE TABLE leaderboard(
    chall_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    chall_date DATE NOT NULL,
    chall_score INT NOT NULL,
    chall_name VARCHAR(30) NOT NULL,
    chall_duration_seconds INT NOT NULL --Cuanto tiempo estuvo el usuario respondiendo, para desempatar/filtrar trampas
);


CREATE INDEX idx_leaderboard_date_score ON leaderboard (chall_date, chall_score DESC);  --Para optimizar la consulta