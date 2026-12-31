-- Base D1 `semanasantaopendata-aforo` (ver worker/aforo.js).
CREATE TABLE IF NOT EXISTS visitas (
  sitio     TEXT    NOT NULL,
  visitante TEXT    NOT NULL,
  visto     INTEGER NOT NULL,
  PRIMARY KEY (sitio, visitante)
) WITHOUT ROWID;
