<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{{ $titre }} — Agora</title>
<style>
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #1d4ed8; color: #ffffff; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  h1 { font-size: 20px; letter-spacing: -0.02em; margin: 12px 0 0; }
  h2 { font-size: 14px; margin-top: 24px; color: #1e293b; }
  .entete { margin-bottom: 6px; }
  .entete table { margin-top: 0; }
  .entete td { border: none; padding: 0; vertical-align: middle; }
  .entete .marque { font-size: 22px; font-weight: bold; letter-spacing: 0.12em; color: #1d4ed8; }
  .entete .slogan { font-size: 10px; color: #64748b; letter-spacing: 0.06em; text-transform: uppercase; }
  .filet { border: none; border-top: 3px solid #2563eb; margin: 10px 0 0; }
  .meta { color: #64748b; font-size: 10px; margin-top: 4px; }
  .footer { margin-top: 30px; font-size: 9px; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 6px; }
</style>
</head>
<body>
  <div class="entete">
    <table>
      <tr>
        <td width="52">
          <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 48 48">
            <defs>
              <linearGradient id="agora-fond" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#3b82f6"/>
                <stop offset="1" stop-color="#1d4ed8"/>
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="44" height="44" rx="11" fill="url(#agora-fond)"/>
            <path d="M10 36 L24 10 L38 36" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16.5 27.5 H31.5" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
          </svg>
        </td>
        <td>
          <div class="marque">AGORA</div>
          <div class="slogan">Vie estudiantine</div>
        </td>
      </tr>
    </table>
  </div>
  <hr class="filet">
  <h1>{{ $titre }}</h1>
  <p class="meta">Généré le {{ now()->format('d/m/Y à H:i') }}</p>
  @yield('contenu')
  <p class="footer">Agora · Vie estudiantine</p>
</body>
</html>
