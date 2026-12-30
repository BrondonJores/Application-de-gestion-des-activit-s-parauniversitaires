<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{{ $titre }} - Agora</title>
<style>
  @page {
    size: A4 portrait;
    margin: 24px 32px 48px;
  }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 10px; line-height: 1.4; color: #0f172a; }
  h1 { font-size: 18px; letter-spacing: -0.02em; margin: 10px 0 0; }
  h2 { font-size: 12px; margin: 16px 0 6px; color: #1e293b; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
  th { background: #f1f5f9; color: #334155; font-size: 8px; text-transform: uppercase; letter-spacing: 0.04em; }
  thead { display: table-header-group; }
  tbody tr { page-break-inside: avoid; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  .bandeau-haut { border-bottom: 2px solid #1d4ed8; margin: 0 0 8px; }
  .bandeau-haut td { border: none; color: #334155; padding: 4px 3px 8px; vertical-align: middle; background: #ffffff; }
  .bandeau-haut td:first-child { padding-left: 0; width: 38px; }
  .bandeau-haut td:last-child { padding-right: 0; }
  .tuile-table { width: 30px; height: 30px; margin: 0; border-collapse: collapse; }
  .tuile-table td {
    width: 30px; height: 30px; padding: 0; border: none; border-radius: 6px;
    background: #1d4ed8; color: #ffffff;
    font-size: 16px; font-weight: bold; text-align: center; vertical-align: middle;
  }
  .bandeau-haut .marque { font-size: 15px; font-weight: bold; letter-spacing: 0.12em; color: #1d4ed8; }
  .bandeau-haut .slogan { font-size: 8px; letter-spacing: 0.06em; text-transform: uppercase; color: #64748b; }
  .bandeau-haut .droit { text-align: right; font-size: 8px; white-space: nowrap; color: #475569; }
  .tableau-infos th { width: 18%; }
  .tableau-infos td { width: 32%; }
  .tableau-membres, .tableau-bureau { table-layout: fixed; }
  .tableau-membres .cellule-photo, .tableau-bureau .cellule-photo { width: 12%; text-align: center; vertical-align: middle; }
  .tableau-membres .cellule-nom { width: 38%; }
  .tableau-membres .cellule-fonction { width: 25%; }
  .tableau-membres .cellule-date { width: 25%; white-space: nowrap; }
  .tableau-bureau .cellule-poste { width: 30%; }
  .tableau-bureau .cellule-nom { width: 58%; }
  .photo-pdf { display: inline-block; width: 40px; height: 40px; border: 1px solid #dbe3ee; border-radius: 4px; vertical-align: middle; }
  .initiales-table { width: 40px; height: 40px; margin: 0 auto; border-collapse: collapse; }
  .initiales-table td {
    width: 40px; height: 40px; padding: 0; border: 1px solid #dbe3ee; border-radius: 6px;
    background: #e8effb; color: #1d4ed8; font-size: 13px; font-weight: bold;
    text-align: center; vertical-align: middle;
  }
  .nom-membre { font-weight: bold; color: #0f172a; }
  .fonction-membre { color: #334155; }
  .date-bureau { margin: 2px 0 0; color: #64748b; font-size: 8px; }
  .vide { color: #64748b; font-style: italic; }
  .pied-page {
    position: fixed;
    left: 0; right: 0; bottom: -34px;
    border-top: 1px solid #cbd5e1;
    padding-top: 6px;
    font-size: 9px; color: #64748b;
  }
</style>
</head>
<body>
  <table class="bandeau-haut">
    <tr>
      <td><table class="tuile-table"><tr><td>A</td></tr></table></td>
      <td>
        <div class="marque">AGORA</div>
        <div class="slogan">Vie estudiantine</div>
      </td>
      <td class="droit">
        <div>Généré le {{ now()->format('d/m/Y à H:i') }}</div>
        @if (!empty($auteur))
          <div>Établi par {{ $auteur }}</div>
        @endif
      </td>
    </tr>
  </table>
  <h1>{{ $titre }}</h1>
  @yield('contenu')
  <div class="pied-page">Agora - Vie estudiantine</div>
  <script type="text/php">
    if (isset($pdf)) {
        $font = $fontMetrics->getFont('DejaVu Sans', 'normal');
        $pdf->page_text(490, 815, 'Page {PAGE_NUM}', $font, 9, [0.39, 0.45, 0.55]);
    }
  </script>
</body>
</html>
