@extends('documents.layout', ['titre' => $activite->titre])

@section('contenu')
  @if (!empty($imageDataUri))
    <div style="text-align: center; margin: 12px 0 16px;">
      <img src="{{ $imageDataUri }}" alt="" style="max-width: 100%; max-height: 260px; border: 1px solid #cbd5e1; border-radius: 6px;">
    </div>
  @endif
  <h2 style="text-align: center; font-size: 22px;">{{ $activite->titre }}</h2>
  <p style="text-align: center;">Organisé par <strong>{{ $activite->club->nom }}</strong></p>
  <table>
    @if ($activite->type)
      <tr><th>Type</th><td>{{ $activite->type }}</td></tr>
    @endif
    <tr><th>Début</th><td>{{ $activite->date_debut?->format('d/m/Y à H:i') }}</td></tr>
    <tr><th>Fin</th><td>{{ $activite->date_fin?->format('d/m/Y à H:i') }}</td></tr>
    @if ($activite->lieu)
      <tr><th>Lieu</th><td>{{ $activite->lieu }}</td></tr>
    @endif
    @if ($activite->salle)
      <tr><th>Salle</th><td>{{ $activite->salle->nom }}</td></tr>
    @endif
  </table>
  @if ($activite->description)
    <h2>Programme</h2>
    <p>{{ $activite->description }}</p>
  @endif
@endsection
