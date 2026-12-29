-- ============================================================================
-- Agora (gestion des activites parauniversitaires) — Schema SQL v1
-- Cible : MySQL 8 / InnoDB, utf8mb4. Etape 0 (28/11/2026).
-- Usage PowerAMC : reverse-engineering de ce script pour produire MCD/MLD/MPD,
-- puis confrontations MCD -> MLD -> MPD contre ce fichier versionne.
-- Ordre de creation : referentiels -> acteurs -> structures -> activites -> suivi.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS parauniversitaire
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parauniversitaire;

-- ----------------------------------------------------------------------------
-- 1. REFERENTIELS : roles et utilisateurs (auth + droits selon profils)
-- ----------------------------------------------------------------------------
CREATE TABLE roles (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code        VARCHAR(30)     NOT NULL,
  libelle     VARCHAR(100)    NOT NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_roles_code UNIQUE (code),
  CONSTRAINT ck_roles_code CHECK (code IN
    ('ADMIN','RESP_VE','ADE','PRESIDENT_CLUB','MEMBRE','PARRAIN'))
) ENGINE=InnoDB;

CREATE TABLE users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom           VARCHAR(100)    NOT NULL,
  prenom        VARCHAR(100)    NOT NULL,
  email         VARCHAR(255)    NOT NULL,
  password_hash VARCHAR(255)    NOT NULL,
  role_id       BIGINT UNSIGNED NOT NULL,
  statut        ENUM('ACTIF','SUSPENDU') NOT NULL DEFAULT 'ACTIF',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id)
    REFERENCES roles (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_users_role (role_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. STRUCTURES : clubs, parrains, membres, bureaux et mandats
-- ----------------------------------------------------------------------------
CREATE TABLE clubs (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom            VARCHAR(150)    NOT NULL,
  sigle          VARCHAR(20)     NULL,
  description    TEXT            NULL,
  date_creation  DATE            NULL,
  statut         ENUM('ACTIF','EN_SOMMEIL','DISSOUS') NOT NULL DEFAULT 'ACTIF',
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_clubs_nom UNIQUE (nom)
) ENGINE=InnoDB;

CREATE TABLE parrains (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom        VARCHAR(100)    NOT NULL,
  prenom     VARCHAR(100)    NOT NULL,
  email      VARCHAR(255)    NULL,
  telephone  VARCHAR(30)     NULL,
  type       ENUM('PARRAIN','MARRAINE','EXTERNE') NOT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_parrains_email UNIQUE (email)
) ENGINE=InnoDB;

-- Un parrain/marraine peut suivre plusieurs clubs (et inversement) : N-N date.
CREATE TABLE parrainages (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id     BIGINT UNSIGNED NOT NULL,
  parrain_id  BIGINT UNSIGNED NOT NULL,
  date_debut  DATE            NOT NULL,
  date_fin    DATE            NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_parrainages_club_parrain_debut UNIQUE (club_id, parrain_id, date_debut),
  CONSTRAINT fk_parrainages_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_parrainages_parrain FOREIGN KEY (parrain_id)
    REFERENCES parrains (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT ck_parrainages_dates CHECK (date_fin IS NULL OR date_fin >= date_debut),
  INDEX idx_parrainages_club (club_id),
  INDEX idx_parrainages_parrain (parrain_id)
) ENGINE=InnoDB;

-- Appartenance d'un utilisateur a un club avec fonction (trombinoscope).
CREATE TABLE club_membres (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id        BIGINT UNSIGNED NOT NULL,
  user_id        BIGINT UNSIGNED NOT NULL,
  fonction       VARCHAR(100)    NOT NULL DEFAULT 'Membre',
  date_adhesion  DATE            NOT NULL,
  date_fin       DATE            NULL,
  statut         ENUM('ACTIF','INACTIF') NOT NULL DEFAULT 'ACTIF',
  photo_path     VARCHAR(255)    NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_club_membres_club_user UNIQUE (club_id, user_id),
  CONSTRAINT fk_club_membres_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_club_membres_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT ck_club_membres_dates CHECK (date_fin IS NULL OR date_fin >= date_adhesion),
  INDEX idx_club_membres_user (user_id)
) ENGINE=InnoDB;

-- Bureau d'un club sur un mandat (date_debut/date_fin = mandat).
CREATE TABLE bureaux (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id     BIGINT UNSIGNED NOT NULL,
  date_debut  DATE            NOT NULL,
  date_fin    DATE            NULL,
  statut      ENUM('EN_COURS','TERMINE') NOT NULL DEFAULT 'EN_COURS',
  PRIMARY KEY (id),
  CONSTRAINT fk_bureaux_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT ck_bureaux_dates CHECK (date_fin IS NULL OR date_fin >= date_debut),
  INDEX idx_bureaux_club (club_id)
) ENGINE=InnoDB;

CREATE TABLE bureau_membres (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  bureau_id  BIGINT UNSIGNED NOT NULL,
  user_id    BIGINT UNSIGNED NOT NULL,
  poste      VARCHAR(100)    NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uq_bureau_membres_bureau_user UNIQUE (bureau_id, user_id),
  CONSTRAINT fk_bureau_membres_bureau FOREIGN KEY (bureau_id)
    REFERENCES bureaux (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bureau_membres_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_bureau_membres_user (user_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. LIEUX : salles et espaces reservables
-- ----------------------------------------------------------------------------
CREATE TABLE salles (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom          VARCHAR(150)    NOT NULL,
  type         ENUM('SALLE','AMPHI','ESPACE_EXTERIEUR','AUTRE') NOT NULL DEFAULT 'SALLE',
  capacite     INT UNSIGNED    NULL,
  localisation VARCHAR(255)    NULL,
  statut       ENUM('DISPONIBLE','INDISPONIBLE') NOT NULL DEFAULT 'DISPONIBLE',
  PRIMARY KEY (id),
  CONSTRAINT uq_salles_nom UNIQUE (nom)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. ACTIVITES : proposition par un club, cycle de vie, validation RESP_VE
-- ----------------------------------------------------------------------------
CREATE TABLE activites (
  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id              BIGINT UNSIGNED NOT NULL,
  titre                VARCHAR(200)    NOT NULL,
  description          TEXT            NULL,
  type                 VARCHAR(100)    NULL,
  date_debut           DATETIME        NOT NULL,
  date_fin             DATETIME        NOT NULL,
  lieu                 VARCHAR(255)    NULL,
  salle_id             BIGINT UNSIGNED NULL,
  statut               ENUM('PROPOSEE','EN_VERIFICATION','VALIDEE','REJETEE',
                            'EN_COURS','TERMINEE','ARCHIVEE')
                       NOT NULL DEFAULT 'PROPOSEE',
  budget_previsionnel  DECIMAL(12,2)   NULL,
  bilan                TEXT            NULL,
  created_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_activites_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_activites_salle FOREIGN KEY (salle_id)
    REFERENCES salles (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT ck_activites_dates CHECK (date_fin >= date_debut),
  CONSTRAINT ck_activites_budget CHECK (budget_previsionnel IS NULL OR budget_previsionnel >= 0),
  INDEX idx_activites_club (club_id),
  INDEX idx_activites_statut (statut),
  INDEX idx_activites_dates (date_debut, date_fin)
) ENGINE=InnoDB;

-- Decisions de validation (historique des decisions, une ligne par decision).
CREATE TABLE validations (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  activite_id   BIGINT UNSIGNED NOT NULL,
  valideur_id   BIGINT UNSIGNED NOT NULL,
  decision      ENUM('VALIDEE','REJETEE','MISE_EN_VERIFICATION') NOT NULL,
  commentaire   TEXT            NULL,
  date_decision TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_validations_activite FOREIGN KEY (activite_id)
    REFERENCES activites (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_validations_valideur FOREIGN KEY (valideur_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_validations_activite (activite_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. RESERVATIONS : anti-chevauchement gere sous transaction (cf. archi).
--    MySQL n'a pas de contrainte d'exclusion : la regle est appliquee par
--    l'API (verrou pessimiste + verification dans la meme transaction).
-- ----------------------------------------------------------------------------
CREATE TABLE reservations (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  salle_id     BIGINT UNSIGNED NOT NULL,
  activite_id  BIGINT UNSIGNED NULL,
  demandeur_id BIGINT UNSIGNED NOT NULL,
  date_debut   DATETIME        NOT NULL,
  date_fin     DATETIME        NOT NULL,
  statut       ENUM('DEMANDEE','CONFIRMEE','REFUSEE','ANNULEE')
               NOT NULL DEFAULT 'DEMANDEE',
  motif_refus  TEXT            NULL,
  created_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reservations_salle FOREIGN KEY (salle_id)
    REFERENCES salles (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_reservations_activite FOREIGN KEY (activite_id)
    REFERENCES activites (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_reservations_demandeur FOREIGN KEY (demandeur_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT ck_reservations_dates CHECK (date_fin > date_debut),
  INDEX idx_reservations_salle_creneau (salle_id, date_debut, date_fin, statut),
  INDEX idx_reservations_activite (activite_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. DOCUMENTS, PRIX ET HISTORIQUE (dashboard + tracabilite)
-- ----------------------------------------------------------------------------
CREATE TABLE documents (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  activite_id   BIGINT UNSIGNED NULL,
  club_id       BIGINT UNSIGNED NULL,
  type          ENUM('TROMBINOSCOPE','LISTE_MEMBRES','AFFICHE','PV','ATTESTATION','AUTRE')
                NOT NULL,
  titre         VARCHAR(200)    NOT NULL,
  chemin_fichier VARCHAR(500)   NOT NULL,
  genere_par    BIGINT UNSIGNED NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_documents_activite FOREIGN KEY (activite_id)
    REFERENCES activites (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_documents_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_documents_genere_par FOREIGN KEY (genere_par)
    REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT ck_documents_rattachement
    CHECK (activite_id IS NOT NULL OR club_id IS NOT NULL),
  INDEX idx_documents_club (club_id),
  INDEX idx_documents_activite (activite_id)
) ENGINE=InnoDB;

CREATE TABLE prix (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  activite_id    BIGINT UNSIGNED NULL,
  club_id        BIGINT UNSIGNED NOT NULL,
  titre          VARCHAR(200)    NOT NULL,
  organisme      VARCHAR(200)    NULL,
  rang           VARCHAR(50)     NULL,
  date_obtention DATE            NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_prix_activite FOREIGN KEY (activite_id)
    REFERENCES activites (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_prix_club FOREIGN KEY (club_id)
    REFERENCES clubs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_prix_club (club_id)
) ENGINE=InnoDB;

-- Journal append-only : on n'UPDATE/DELETE jamais (tracabilite des decisions).
CREATE TABLE historique (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NULL,
  entite     VARCHAR(50)     NOT NULL,
  entite_id  BIGINT UNSIGNED NOT NULL,
  action     VARCHAR(100)    NOT NULL,
  details    JSON            NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_historique_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT ck_historique_entite CHECK (entite IN
    ('club','activite','reservation','validation','document','prix','bureau','membre')),
  INDEX idx_historique_entite (entite, entite_id),
  INDEX idx_historique_user (user_id)
) ENGINE=InnoDB;
