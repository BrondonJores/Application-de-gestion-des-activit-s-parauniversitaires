import type { User } from '../api/types';

export type DroitResume = {
  libelle: string;
  detail: string;
  autorise: boolean;
};

// Indications d'affichage uniquement : seule l'API autorise.
function aRole(user: User | null, codes: string[]): boolean {
  return !!user && (codes.includes(user.role.code) || user.role.code === 'ADMIN');
}

export function estAdmin(user: User | null): boolean {
  return user?.role.code === 'ADMIN';
}

export function estAde(user: User | null): boolean {
  return aRole(user, ['ADE']);
}

export function estParrain(user: User | null): boolean {
  return user?.role.code === 'PARRAIN';
}

export function peutEcrireClubs(user: User | null): boolean {
  return aRole(user, ['ADE']);
}

export function peutGererMembres(user: User | null): boolean {
  return aRole(user, ['ADE', 'PRESIDENT_CLUB']);
}

export function peutValider(user: User | null): boolean {
  return aRole(user, ['RESP_VE']);
}

export function peutPiloterActivite(user: User | null): boolean {
  return aRole(user, ['ADE', 'PRESIDENT_CLUB']);
}

export function peutProposerActivite(user: User | null): boolean {
  return !!user && !estParrain(user);
}

export function estPilotage(user: User | null): boolean {
  return aRole(user, ['ADE', 'RESP_VE']);
}

export function peutGererSalles(user: User | null): boolean {
  return aRole(user, ['ADE']);
}

export function peutVoirAnnuaire(user: User | null): boolean {
  return !!user && !estParrain(user);
}

// Résumé lisible des droits du compte connecté (pour Paramètres -> "Mes accès").
export function decrireDroits(user: User | null): DroitResume[] {
  if (!user) {
    return [];
  }

  return [
    {
      libelle: 'Consulter les clubs, activités, salles et le calendrier',
      detail: 'Lecture ouverte à tous les comptes connectés.',
      autorise: true,
    },
    {
      libelle: 'Proposer et modifier une activité',
      detail: estAdmin(user) || estAde(user)
        ? 'Autorisé sur tous les clubs.'
        : peutProposerActivite(user)
          ? 'Autorisé pour les clubs dont vous êtes membre actif.'
          : 'Non disponible pour les comptes parrains.',
      autorise: peutProposerActivite(user),
    },
    {
      libelle: 'Valider, rejeter ou préanalyser une activité (IA)',
      detail: peutValider(user)
        ? 'Accès à la file de validation et au bouton Préanalyse IA.'
        : 'Réservé au Responsable de la Vie Estudiantine et à l’administrateur.',
      autorise: peutValider(user),
    },
    {
      libelle: 'Gérer les membres, photos et prix d’un club',
      detail: estAdmin(user) || estAde(user)
        ? 'Autorisé sur tous les clubs.'
        : user.role.code === 'PRESIDENT_CLUB'
          ? 'Autorisé sur les clubs que vous présidez.'
          : 'Réservé aux présidents de club, à l’ADE et à l’administrateur.',
      autorise: peutGererMembres(user),
    },
    {
      libelle: 'Créer ou modifier clubs, bureaux, parrains et salles',
      detail: peutEcrireClubs(user)
        ? 'Gestion administrative complète du référentiel.'
        : 'Réservé à l’ADE et à l’administrateur.',
      autorise: peutEcrireClubs(user),
    },
    {
      libelle: 'Confirmer ou refuser les réservations de salles',
      detail: estAde(user)
        ? 'Traitement des demandes de salles en attente.'
        : 'Vous pouvez soumettre et annuler vos propres demandes.',
      autorise: estAde(user),
    },
    {
      libelle: 'Consulter le tableau de bord et le journal d’audit',
      detail: estPilotage(user)
        ? 'Accès complet aux indicateurs et à l’historique des actions.'
        : 'Réservé au pilotage (ADE, Resp. VE, Admin).',
      autorise: estPilotage(user),
    },
    {
      libelle: 'Consulter l’annuaire global des utilisateurs',
      detail: peutVoirAnnuaire(user)
        ? 'Recherche disponible pour ajouter des membres ou bénéficiaires.'
        : 'Restreint aux comptes internes (les parrains n’y ont pas accès).',
      autorise: peutVoirAnnuaire(user),
    },
  ];
}
