@extends('documents.layout', ['titre' => "Trombinoscope — {$club->nom}"])

@section('contenu')
  <h2>Membres actifs ({{ $club->membres->count() }})</h2>
  <table>
    <thead>
      <tr><th>Nom</th><th>Prénom</th><th>Fonction</th><th>Adhésion</th></tr>
    </thead>
    <tbody>
    @foreach ($club->membres as $membre)
      <tr>
        <td>{{ $membre->user->nom }}</td>
        <td>{{ $membre->user->prenom }}</td>
        <td>{{ $membre->fonction }}</td>
        <td>{{ $membre->date_adhesion?->format('d/m/Y') }}</td>
      </tr>
    @endforeach
    </tbody>
  </table>

  @if ($bureau = $club->bureaux->first())
    <h2>Bureau en cours (depuis le {{ $bureau->date_debut?->format('d/m/Y') }})</h2>
    <table>
      <thead>
        <tr><th>Poste</th><th>Nom</th><th>Prénom</th></tr>
      </thead>
      <tbody>
      @foreach ($bureau->membres as $membre)
        <tr>
          <td>{{ $membre->poste }}</td>
          <td>{{ $membre->user->nom }}</td>
          <td>{{ $membre->user->prenom }}</td>
        </tr>
      @endforeach
      </tbody>
    </table>
  @endif
@endsection
