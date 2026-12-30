@extends('documents.layout', ['titre' => "Liste des membres : {$club->nom}"])

@section('contenu')
  <h2>{{ $club->membres->count() }} {{ \Illuminate\Support\Str::plural('adhésion', $club->membres->count()) }}</h2>
  <table>
    <thead>
      <tr><th>Nom</th><th>Prénom</th><th>Email</th><th>Fonction</th><th>Adhésion</th><th>Fin</th><th>Statut</th></tr>
    </thead>
    <tbody>
    @foreach ($club->membres as $membre)
      <tr>
        <td>{{ $membre->user->nom }}</td>
        <td>{{ $membre->user->prenom }}</td>
        <td>{{ $membre->user->email }}</td>
        <td>{{ $membre->fonction }}</td>
        <td>{{ $membre->date_adhesion?->format('d/m/Y') }}</td>
        <td>{{ $membre->date_fin?->format('d/m/Y') }}</td>
        <td>{{ \App\Support\Libelles::statut($membre->statut) }}</td>
      </tr>
    @endforeach
    </tbody>
  </table>
@endsection
