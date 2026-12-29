<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{{ $titre }} — Agora</title>
<style>
  @page {
    margin: 28px 34px 54px 34px;
  }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #0f172a; }
  h1 { font-size: 20px; letter-spacing: -0.02em; margin: 14px 0 0; }
  h2 { font-size: 14px; margin-top: 24px; color: #1e293b; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #1d4ed8; color: #ffffff; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
  thead { display: table-header-group; }
  tbody tr { page-break-inside: avoid; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  .bandeau-haut { background: #1d4ed8; border-radius: 10px; margin-top: 0; }
  .bandeau-haut td { border: none; color: #ffffff; padding: 12px 6px; vertical-align: middle; }
  .bandeau-haut td:first-child { padding-left: 14px; width: 54px; }
  .bandeau-haut td:last-child { padding-right: 14px; }
  .bandeau-haut .tuile {
    width: 40px; height: 40px; border-radius: 10px;
    background: #ffffff; color: #1d4ed8;
    font-size: 24px; font-weight: bold; text-align: center; line-height: 40px;
  }
  .bandeau-haut .marque { font-size: 20px; font-weight: bold; letter-spacing: 0.12em; }
  .bandeau-haut .slogan { font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; }
  .bandeau-haut .droit { text-align: right; font-size: 10px; white-space: nowrap; }
  .resume { background: #eff6ff; border: 1px solid #bfdbfe; padding: 10px 12px; margin-top: 16px; }
  .resume-label { color: #1d4ed8; font-size: 9px; font-weight: bold; text-transform: uppercase; }
  .resume-separateur { padding: 0 8px; color: #94a3b8; }
  .grille-membres { table-layout: fixed; margin-top: 10px; }
  .grille-membres > tbody > tr > td { width: 33.33%; padding: 4px; border: 0; background: transparent; vertical-align: top; }
  .carte-membre { margin: 0; border: 1px solid #dbeafe; background: #ffffff; }
  .carte-membre td { border: 0; background: #ffffff; vertical-align: middle; }
  .carte-membre .portrait { width: 64px; padding: 8px; }
  .carte-membre .portrait img { width: 56px; height: 56px; border-radius: 28px; }
  .carte-membre .initiales, .initiales-petites {
    display: block; width: 56px; height: 56px; border-radius: 28px;
    background: #dbeafe; color: #1d4ed8; font-size: 17px; font-weight: bold;
    text-align: center; line-height: 56px;
  }
  .carte-membre .identite { padding: 8px 6px; }
  .carte-membre .identite strong, .carte-membre .identite span, .carte-membre .identite small { display: block; }
  .carte-membre .identite strong { font-size: 10px; }
  .carte-membre .identite span { margin-top: 3px; color: #1d4ed8; }
  .carte-membre .identite small { margin-top: 4px; color: #64748b; font-size: 8px; }
  .titre-bureau small { margin-left: 6px; color: #64748b; font-size: 9px; font-weight: normal; }
  .membre-bureau { display: block; min-height: 32px; }
  .membre-bureau img, .membre-bureau .initiales-petites { float: left; width: 30px; height: 30px; margin-right: 8px; border-radius: 15px; }
  .membre-bureau img { width: 30px; }
  .initiales-petites { font-size: 9px; line-height: 30px; }
  .vide { color: #64748b; font-style: italic; }
  .pied-page {
    position: fixed;
    left: 0; right: 0; bottom: -34px;
    border-top: 2px solid #2563eb;
    padding-top: 6px;
    font-size: 9px; color: #64748b;
  }
</style>
</head>
<body>
  <table class="bandeau-haut">
    <tr>
      <td><div class="tuile">A</div></td>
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
  <div class="pied-page">Agora · Vie estudiantine</div>
  <script type="text/php">
    if (isset($pdf)) {
        $font = $fontMetrics->getFont('DejaVu Sans', 'normal');
        $pdf->page_text(490, 815, 'Page {PAGE_NUM} / {PAGE_COUNT}', $font, 9, [0.39, 0.45, 0.55]);
    }
  </script>
</body>
</html>
