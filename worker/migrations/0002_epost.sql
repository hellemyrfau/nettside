CREATE TABLE epost_trader (
  sak_id TEXT PRIMARY KEY REFERENCES saker(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE
);

CREATE TABLE sak_epost (
  id TEXT NOT NULL,
  retning TEXT NOT NULL CHECK (retning IN ('inn', 'ut')),
  sak_id TEXT NOT NULL REFERENCES saker(id) ON DELETE CASCADE,
  tid TEXT NOT NULL,
  hvem TEXT NOT NULL,
  epost TEXT NOT NULL,
  tekst TEXT NOT NULL,
  tilstand TEXT NOT NULL CHECK (tilstand IN ('mottatt', 'venter', 'feil', 'sendt')),
  nyttelast TEXT,
  leverandor_id TEXT,
  PRIMARY KEY (retning, id)
);
CREATE INDEX sak_epost_sak ON sak_epost(sak_id, tid);

-- Status og historikk følger samme transaksjon som meldingen.
CREATE TRIGGER sak_epost_sendt AFTER UPDATE OF tilstand ON sak_epost
WHEN NEW.tilstand = 'sendt' AND OLD.tilstand <> 'sendt'
BEGIN
  UPDATE saker SET
    status = CASE WHEN status = 'arkivert' OR EXISTS (
      SELECT 1 FROM sak_epost WHERE sak_id = NEW.sak_id AND retning = 'inn' AND tid >= NEW.tid
    ) THEN status ELSE 'besvart' END,
    ansvarlig = CASE WHEN ansvarlig = '' THEN NEW.epost ELSE ansvarlig END
  WHERE id = NEW.sak_id;
  INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst)
    VALUES (NEW.sak_id, 'logg', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NEW.hvem, NEW.epost, 'sendte svar på e-post');
END;

CREATE TRIGGER sak_epost_mottatt AFTER INSERT ON sak_epost
WHEN NEW.retning = 'inn'
BEGIN
  UPDATE saker SET status = 'under behandling', arkivert = NULL
    WHERE id = NEW.sak_id AND status IN ('besvart', 'arkivert');
  INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst)
    VALUES (NEW.sak_id, 'logg', NEW.tid, NEW.hvem, NEW.epost, 'svar mottatt på e-post');
END;
