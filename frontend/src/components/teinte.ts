export function teinteDepuis(texte: string): number {
  let h = 0;
  for (let i = 0; i < texte.length; i++) {
    h = (h * 31 + texte.charCodeAt(i)) % 360;
  }
  return h;
}
