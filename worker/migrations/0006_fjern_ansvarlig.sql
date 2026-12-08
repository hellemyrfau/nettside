DROP TRIGGER sak_epost_sendt;
ALTER TABLE saker DROP COLUMN ansvarlig;

CREATE TRIGGER sak_epost_sendt AFTER UPDATE OF tilstand ON sak_epost
WHEN NEW.tilstand = 'sendt' AND OLD.tilstand <> 'sendt'
BEGIN
  UPDATE saker SET status = 'besvart', arkivert = NULL
  WHERE id = NEW.sak_id
    AND (arkivert IS NULL OR arkivert < NEW.tid)
    AND NOT EXISTS (
      SELECT 1 FROM sak_epost WHERE sak_id = NEW.sak_id AND retning = 'inn' AND tid >= NEW.tid
    );
  INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst)
    VALUES (NEW.sak_id, 'logg', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NEW.hvem, NEW.epost, 'sendte svar på e-post');
END;
