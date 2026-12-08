ALTER TABLE saker ADD COLUMN kilde TEXT NOT NULL DEFAULT 'nettskjema'
  CHECK (kilde IN ('nettskjema', 'manuell', 'epost'));
ALTER TABLE saker ADD COLUMN emne TEXT NOT NULL DEFAULT '';

-- Kvitteringen overlever saken, slik at gammel e-post ikke gjenoppretter en slettet sak.
CREATE TABLE epost_import (
  nokkel TEXT PRIMARY KEY,
  sak_id TEXT NOT NULL
);
