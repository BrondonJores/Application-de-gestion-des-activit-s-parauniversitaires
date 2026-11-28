-- ============================================================================
-- Seeds minimaux — referentiels indispensables (roles + salles d'exemple).
-- A executer apres 01_schema_base.sql. Les comptes de demo viendront avec
-- les seeders Laravel (etape 3) ; ce fichier ne cree aucun mot de passe.
-- ============================================================================
USE parauniversitaire;

INSERT INTO roles (code, libelle) VALUES
  ('ADMIN',          'Administrateur'),
  ('RESP_VE',        'Responsable de la Vie Estudiantine'),
  ('ADE',            'Association des Etudiants'),
  ('PRESIDENT_CLUB', 'President de club'),
  ('MEMBRE',         'Membre de club'),
  ('PARRAIN',        'Parrain / Marraine')
ON DUPLICATE KEY UPDATE libelle = VALUES(libelle);

INSERT INTO salles (nom, type, capacite, localisation) VALUES
  ('Amphi A', 'AMPHI', 300, 'Batiment central'),
  ('Salle B12', 'SALLE', 40, 'Batiment B, 1er etage'),
  ('Espace plein air', 'ESPACE_EXTERIEUR', 500, 'Cour principale')
ON DUPLICATE KEY UPDATE capacite = VALUES(capacite);
