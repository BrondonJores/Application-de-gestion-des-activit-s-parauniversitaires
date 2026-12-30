@extends('documents.layout', ['titre' => "Trombinoscope : {$club->nom}"])

@section('contenu')
  <table class="tableau-infos">
    <tbody>
      <tr>
        <th>Club</th>
        <td>{{ $club->nom }}</td>
        <th>Édité le</th>
        <td>{{ now()->format('d/m/Y à H:i') }}</td>
      </tr>
      <tr>
        <th>Membres actifs</th>
        <td>{{ $club->membres->count() }}</td>
        <th>Bureau en cours</th>
        <td>
          @if ($bureau)
            {{ $bureau->date_debut?->format('d/m/Y') ?? '-' }} au {{ $bureau->date_fin?->format('d/m/Y') ?? 'En cours' }}
          @else
            Aucun
          @endif
        </td>
      </tr>
    </tbody>
  </table>

  <h2>Annuaire des membres actifs</h2>
  @if ($club->membres->isEmpty())
    <p class="vide">Aucun membre actif à afficher.</p>
  @else
    <table class="tableau-membres">
      <thead>
        <tr>
          <th class="cellule-photo">Photo</th>
          <th class="cellule-nom">Nom complet</th>
          <th class="cellule-fonction">Fonction</th>
          <th class="cellule-date">Date d’adhésion</th>
        </tr>
      </thead>
      <tbody>
      @foreach ($club->membres as $membre)
        <tr>
          <td class="cellule-photo">
            @if (!empty($photosMembres[$membre->id]))
              <img class="photo-pdf" src="{{ $photosMembres[$membre->id] }}" width="40" height="40" alt="">
            @else
              <span class="initiales">
                {{ mb_strtoupper(mb_substr($membre->user->prenom, 0, 1).mb_substr($membre->user->nom, 0, 1)) }}
              </span>
            @endif
          </td>
          <td class="nom-membre">{{ $membre->user->prenom }} {{ $membre->user->nom }}</td>
          <td class="fonction-membre">{{ $membre->fonction }}</td>
          <td>{{ $membre->date_adhesion?->format('d/m/Y') ?? '-' }}</td>
        </tr>
      @endforeach
      </tbody>
    </table>
  @endif

  @if ($bureau)
    <h2>Bureau en cours</h2>
    <p class="date-bureau">
      Mandat du {{ $bureau->date_debut?->format('d/m/Y') ?? '-' }} au {{ $bureau->date_fin?->format('d/m/Y') ?? 'aujourd’hui' }}
    </p>
    <table class="tableau-bureau">
      <thead>
        <tr>
          <th class="cellule-poste">Poste</th>
          <th class="cellule-photo">Photo</th>
          <th class="cellule-nom">Membre</th>
        </tr>
      </thead>
      <tbody>
      @foreach ($bureau->membres as $membre)
        <tr>
          <td class="cellule-poste">{{ $membre->poste }}</td>
          <td class="cellule-photo">
            @if (!empty($photosBureau[$membre->user_id]))
              <img class="photo-pdf" src="{{ $photosBureau[$membre->user_id] }}" width="40" height="40" alt="">
            @else
              <span class="initiales">
                {{ mb_strtoupper(mb_substr($membre->user->prenom, 0, 1).mb_substr($membre->user->nom, 0, 1)) }}
              </span>
            @endif
          </td>
          <td class="nom-membre">{{ $membre->user->prenom }} {{ $membre->user->nom }}</td>
        </tr>
      @endforeach
      </tbody>
    </table>
  @endif
@endsection
