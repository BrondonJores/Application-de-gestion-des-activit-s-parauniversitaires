@extends('documents.layout', ['titre' => "Procès-verbal : {$activite->titre}"])

@section('contenu')
  <table>
    <tr><th>Activité</th><td>{{ $activite->titre }}</td></tr>
    <tr><th>Club</th><td>{{ $activite->club->nom }}</td></tr>
    <tr><th>Période</th><td>du {{ $activite->date_debut?->format('d/m/Y à H:i') }} au {{ $activite->date_fin?->format('d/m/Y à H:i') }}</td></tr>
    <tr><th>Statut</th><td>{{ \App\Support\Libelles::statut($activite->statut) }}</td></tr>
  </table>

  <h2>Décisions ({{ $activite->validations->count() }})</h2>
  <table>
    <thead>
      <tr><th>Date</th><th>Décision</th><th>Valideur</th><th>Commentaire</th></tr>
    </thead>
    <tbody>
    @foreach ($activite->validations as $validation)
      <tr>
        <td>{{ $validation->date_decision?->format('d/m/Y H:i') }}</td>
        <td>{{ \App\Support\Libelles::statut($validation->decision) }}</td>
        <td>{{ $validation->valideur->prenom }} {{ $validation->valideur->nom }}</td>
        <td>{{ $validation->commentaire }}</td>
      </tr>
    @endforeach
    </tbody>
  </table>

  @if ($activite->bilan)
    <h2>Bilan</h2>
    <p>{{ $activite->bilan }}</p>
  @endif
@endsection
