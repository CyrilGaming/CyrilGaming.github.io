// Applique le mode nuit avant l'affichage, pour éviter un flash blanc.
(() => {
  let choix = null;
  try { choix = localStorage.getItem('theme'); } catch {}
  const sombre = choix ? choix === 'nuit' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = sombre ? 'nuit' : 'jour';
  document.documentElement.classList.add('js');
})();
