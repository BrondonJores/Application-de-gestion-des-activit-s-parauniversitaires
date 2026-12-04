<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{{ $titre }}</title>
<style>
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #222; }
  h1 { font-size: 20px; border-bottom: 2px solid #333; padding-bottom: 6px; }
  h2 { font-size: 14px; margin-top: 24px; color: #444; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; }
  th { background: #eee; }
  .meta { color: #666; font-size: 10px; margin-top: 4px; }
  .footer { margin-top: 30px; font-size: 9px; color: #888; border-top: 1px solid #ccc; padding-top: 6px; }
</style>
</head>
<body>
  <h1>{{ $titre }}</h1>
  <p class="meta">Généré le {{ now()->format('d/m/Y à H:i') }}</p>
  @yield('contenu')
  <p class="footer">Application de gestion des activités parauniversitaires</p>
</body>
</html>
