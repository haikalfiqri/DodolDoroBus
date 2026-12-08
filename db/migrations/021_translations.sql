-- UI-language dictionary for text that lives in the database (and server messages).
-- The Korean text is the key; a missing row simply means "show the Korean".
CREATE TABLE translations (
  lang    text NOT NULL CHECK (lang IN ('en')),
  source  text NOT NULL,   -- the Korean text exactly as stored
  target  text NOT NULL,
  PRIMARY KEY (lang, source)
);
