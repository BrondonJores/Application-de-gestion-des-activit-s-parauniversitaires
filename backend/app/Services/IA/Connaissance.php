<?php

namespace App\Services\IA;

// Base de connaissances officielle de l'aide : l'assistant ne répond
// qu'à partir de ce texte (voir OllamaAssistant::aider).
class Connaissance
{
    public static function texte(): string
    {
        return <<<'DOC'
        Agora — plateforme de gestion de la vie estudiantine (clubs, activités, salles, validations, documents).

        Pages : Accueil (tableau personnel) ; Clubs (liste et fiches : trombinoscope, membres, bureaux, parrainages, prix) ;
        Parrains ; Activités (liste, proposition, fiches avec cycle de vie et pilotage) ; Calendrier global (activités et
        réservations, aperçu au clic) ; Salles ; Réservations ; Documents PDF (trombinoscope, liste des membres, procès-verbal,
        attestation, affiche) ; Validations ; Tableau de bord ; Journal ; Notifications ; Paramètres.

        Rôles : MEMBRE (consulter, proposer une activité, demander une salle) ; PRESIDENT_CLUB (gérer les membres de son club,
        piloter ses activités) ; ADE — Administration des Étudiants (gérer clubs, salles et membres, tableau de bord, journal) ;
        RESP_VE — Responsable Vie Estudiantine (valider les activités, tableau de bord) ; ADMIN (tous les droits).

        Cycle d'une activité : Proposée, puis En vérification, puis Validée (ou Rejetée), puis En cours, puis Terminée,
        puis Archivée.

        Proposer une activité : page Activités, bouton « Proposer une activité » (club, titre, dates, lieu, salle, visuel).
        Valider : page Validations (RESP_VE) ou fiche de l'activité (bouton Décider). Réserver une salle : page Réservations,
        bouton « Demander une salle » (un gestionnaire confirme ou refuse avec motif).

        Notifications : la cloche affiche les confirmations, refus et activités à valider ; la page Notifications permet
        de tout marquer comme lu. Chaque action affiche un message de confirmation (toast).
        DOC;
    }
}
