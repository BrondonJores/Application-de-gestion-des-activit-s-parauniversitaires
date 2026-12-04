@extends('documents.layout', ['titre' => 'Attestation de participation'])

@section('contenu')
  <p style="margin-top: 40px; line-height: 1.8;">
    Le club <strong>{{ $activite->club->nom }}</strong> atteste que
    <strong>{{ $user->prenom }} {{ $user->nom }}</strong>
    a participé à l'activité <strong>{{ $activite->titre }}</strong>
    qui s'est tenue du {{ $activite->date_debut?->format('d/m/Y') }}
    au {{ $activite->date_fin?->format('d/m/Y') }}.
  </p>
  <p style="margin-top: 60px;">Fait pour servir et valoir ce que de droit.</p>
@endsection
