CREATE TABLE scores(
    scores_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    scores_date DATE NOT NULL,
    score INT NOT NULL
);


CREATE INDEX idx_scores_date ON scores (scores_date);  --Para optimizar la consulta