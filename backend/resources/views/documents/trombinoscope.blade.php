@extends('documents.layout', ['titre' => "Trombinoscope — {$club->nom}"])

@section('contenu')
  <div class="resume">
    <span class="resume-label">Club</span>
    <strong>{{ $club->nom }}</strong>
    <span class="resume-separateur">·</span>
    <span>{{ $club->membres->count() }} membres actifs</span>
  </div>

  <h2>Membres actifs</h2>
  @if ($club->membres->isEmpty())
    <p class="vide">Aucun membre actif à afficher.</p>
  @else
    <table class="grille-membres">
      <tbody>
      @foreach ($club->membres->chunk(3) as $ligne)
        <tr>
        @foreach ($ligne as $membre)
          <td>
            <table class="carte-membre">
              <tr>
                <td class="portrait">
                  @if (!empty($photosMembres[$membre->id]))
                    <img src="{{ $photosMembres[$membre->id] }}" alt="">
                  @else
                    <div class="initiales">
                      {{ mb_strtoupper(mb_substr($membre->user->prenom, 0, 1).mb_substr($membre->user->nom, 0, 1)) }}
                    </div>
                  @endif
                </td>
                <td class="identite">
                  <strong>{{ $membre->user->prenom }} {{ $membre->user->nom }}</strong>
                  <span>{{ $membre->fonction }}</span>
                  <small>Depuis le {{ $membre->date_adhesion?->format('d/m/Y') }}</small>
                </td>
              </tr>
            </table>
          </td>
        @endforeach
        @for ($colonne = $ligne->count(); $colonne < 3; $colonne++)
          <td></td>
        @endfor
        </tr>
      @endforeach
      </tbody>
    </table>
  @endif

  @if ($bureau = $club->bureaux->first())
    <h2 class="titre-bureau">Bureau en cours <small>Depuis le {{ $bureau->date_debut?->format('d/m/Y') }}</small></h2>
    <table class="liste-bureau">
      <thead>
        <tr><th>Poste</th><th>Membre</th></tr>
      </thead>
      <tbody>
      @foreach ($bureau->membres as $membre)
        <tr>
          <td>{{ $membre->poste }}</td>
          <td>
            <span class="membre-bureau">
              @if (!empty($photosBureau[$membre->user_id]))
                <img src="{{ $photosBureau[$membre->user_id] }}" alt="">
              @else
                <span class="initiales-petites">
                  {{ mb_strtoupper(mb_substr($membre->user->prenom, 0, 1).mb_substr($membre->user->nom, 0, 1)) }}
                </span>
              @endif
              <strong>{{ $membre->user->prenom }} {{ $membre->user->nom }}</strong>
            </span>
          </td>
        </tr>
      @endforeach
      </tbody>
    </table>
  @endif
@endsection
