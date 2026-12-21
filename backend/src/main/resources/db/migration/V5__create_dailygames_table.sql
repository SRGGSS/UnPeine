CREATE TABLE savedgames(
    dailygame_uuid UUID PRIMARY KEY,
    dailygame_score INT NOT NULL DEFAULT 0,
    dailygame_date DATE NOT NULL
);

CREATE TABLE guessdata (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    game_id UUID NOT NULL REFERENCES savedgames(dailygame_uuid) ON DELETE CASCADE,
    guess_number INT NOT NULL,
    correct_price NUMERIC(10, 2) NOT NULL,
    guessed_price NUMERIC(10, 2) NOT NULL,
    score INT NOT NULL,

    UNIQUE (game_id, guess_number)
);