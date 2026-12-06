ALTER TABLE sak_epost ADD COLUMN leverandor TEXT;
ALTER TABLE sak_epost ADD COLUMN sendekonto TEXT;
ALTER TABLE sak_epost ADD COLUMN melding_id TEXT;
ALTER TABLE sak_epost ADD COLUMN startet TEXT;
ALTER TABLE sak_epost ADD COLUMN erstatter TEXT;
CREATE INDEX sak_epost_melding_id ON sak_epost(melding_id) WHERE retning = 'ut';
CREATE UNIQUE INDEX sak_epost_erstatter ON sak_epost(erstatter) WHERE erstatter IS NOT NULL;

CREATE TABLE epost_postkasse (
  adresse TEXT PRIMARY KEY,
  uidvalidity TEXT,
  siste_uid INTEGER NOT NULL DEFAULT 0,
  siste_synk TEXT,
  lease TEXT
);

DROP TRIGGER sak_epost_sendt;
CREATE TRIGGER sak_epost_sendt AFTER UPDATE OF tilstand ON sak_epost
WHEN NEW.tilstand = 'sendt' AND OLD.tilstand <> 'sendt'
BEGIN
  UPDATE saker SET
    status = 'besvart', arkivert = NULL,
    ansvarlig = CASE WHEN ansvarlig = '' THEN NEW.epost ELSE ansvarlig END
  WHERE id = NEW.sak_id
    AND (arkivert IS NULL OR arkivert < NEW.tid)
    AND NOT EXISTS (
      SELECT 1 FROM sak_epost WHERE sak_id = NEW.sak_id AND retning = 'inn' AND tid >= NEW.tid
    );
  INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst)
    VALUES (NEW.sak_id, 'logg', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NEW.hvem, NEW.epost, 'sendte svar på e-post');
END;
