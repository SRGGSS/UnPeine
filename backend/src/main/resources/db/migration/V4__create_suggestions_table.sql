CREATE TABLE suggestions(
    suggestion_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    suggestion_text VARCHAR(300) NOT NULL,
    suggestion_date DATE NOT NULL,
    suggestion_mail TEXT
);