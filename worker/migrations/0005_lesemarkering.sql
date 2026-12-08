ALTER TABLE saker ADD COLUMN mottatt_versjon INTEGER NOT NULL DEFAULT 1;
ALTER TABLE saker ADD COLUMN lest_versjon INTEGER NOT NULL DEFAULT 0;

UPDATE saker SET lest_versjon = 1,
  status = CASE WHEN kilde = 'manuell' AND status = 'ny' THEN 'under behandling' ELSE status END
WHERE status <> 'ny' OR kilde = 'manuell';

DROP TRIGGER sak_epost_mottatt;
CREATE TRIGGER sak_epost_mottatt AFTER INSERT ON sak_epost
WHEN NEW.retning = 'inn'
BEGIN
  UPDATE saker SET mottatt_versjon = mottatt_versjon + 1,
    status = CASE WHEN status IN ('besvart', 'arkivert') THEN 'under behandling' ELSE status END,
    arkivert = NULL
  WHERE id = NEW.sak_id;
  INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst)
    VALUES (NEW.sak_id, 'logg', NEW.tid, NEW.hvem, NEW.epost, 'svar mottatt på e-post');
END;
