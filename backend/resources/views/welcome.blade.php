<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ config('app.name', 'Agora') }} — API</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: #f1f5f9;
    color: #0f172a;
  }
  main {
    text-align: center;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    box-shadow: 0 10px 28px rgba(2, 6, 23, 0.14);
    padding: 2.5rem 3.5rem;
  }
  h1 { margin: 1rem 0 0.2rem; font-size: 1.8rem; letter-spacing: 0.08em; }
  p { margin: 0; color: #64748b; }
  .etat { margin-top: 1.2rem; font-size: 0.85rem; }
  .etat .point {
    display: inline-block;
    width: 0.6rem;
    height: 0.6rem;
    margin-right: 0.4rem;
    border-radius: 999px;
    background: #059669;
  }
</style>
</head>
<body>
  <main>
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 48 48" role="img" aria-label="Agora">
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
    <h1>{{ config('app.name', 'Agora') }}</h1>
    <p>Vie estudiantine · API</p>
    <p class="etat"><span class="point"></span>Service opérationnel</p>
  </main>
</body>
</html>
