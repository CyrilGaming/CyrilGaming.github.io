// Langue, mode nuit, onglets et apparition des parties de la page.
(() => {
  const racine = document.documentElement;
  const garder = (cle, valeur) => { try { localStorage.setItem(cle, valeur); } catch {} };
  const lire = cle => { try { return localStorage.getItem(cle); } catch { return null; } };

  /* Langue : le français est dans le HTML, l'anglais dans les attributs data-en. */
  const textes = [...document.querySelectorAll('[data-en]')].map(el => ({ el, fr: el.innerHTML, en: el.dataset.en }));
  const attributs = ['alt', 'aria-label', 'content'].flatMap(nom =>
    [...document.querySelectorAll(`[data-en-${nom}]`)].map(el => ({
      el, nom, fr: el.getAttribute(nom), en: el.getAttribute(`data-en-${nom}`),
    })));
  const btnLangue = document.getElementById('langue');
  const btnTheme = document.getElementById('theme');

  function nommerTheme() {
    const nuit = racine.dataset.theme === 'nuit';
    btnTheme.textContent = racine.lang === 'en'
      ? (nuit ? 'Day mode' : 'Night mode')
      : (nuit ? 'Mode jour' : 'Mode nuit');
  }
  function traduire(langue) {
    racine.lang = langue;
    textes.forEach(t => { t.el.innerHTML = t[langue]; });
    attributs.forEach(a => a.el.setAttribute(a.nom, a[langue]));
    btnLangue.textContent = langue === 'en' ? 'Français' : 'English';
    btnLangue.lang = langue === 'en' ? 'fr' : 'en';
    nommerTheme();
  }
  btnLangue.addEventListener('click', () => {
    const langue = racine.lang === 'en' ? 'fr' : 'en';
    garder('langue', langue);
    traduire(langue);
  });
  // ?lang=en dans l'adresse ouvre directement le site en anglais.
  const demandee = new URLSearchParams(location.search).get('lang') || lire('langue');
  traduire(demandee === 'en' ? 'en' : 'fr');

  /* Mode nuit */
  btnTheme.addEventListener('click', () => {
    racine.dataset.theme = racine.dataset.theme === 'nuit' ? 'jour' : 'nuit';
    garder('theme', racine.dataset.theme);
    nommerTheme();
  });

  /* Onglets des projets */
  const onglets = [...document.querySelectorAll('[role=tab]')];
  if (onglets.length) {
    const ouvrir = (onglet, focus) => {
      onglets.forEach(o => {
        const actif = o === onglet;
        o.setAttribute('aria-selected', actif);
        o.tabIndex = actif ? 0 : -1;
        document.getElementById(o.getAttribute('aria-controls')).hidden = !actif;
      });
      if (focus) onglet.focus();
    };
    onglets.forEach((o, i) => {
      o.addEventListener('click', () => ouvrir(o));
      o.addEventListener('keydown', ev => {
        const pas = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
        if (pas) { ev.preventDefault(); ouvrir(onglets[(i + pas + onglets.length) % onglets.length], true); }
      });
    });
    document.querySelector('.onglets').hidden = false;
    ouvrir(onglets.find(o => '#' + o.getAttribute('aria-controls') === location.hash) || onglets[0]);
  }

  /* Apparition au défilement */
  const parties = document.querySelectorAll('.apparait');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(liste => liste.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add('visible'); obs.unobserve(x.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    parties.forEach(p => obs.observe(p));
  } else parties.forEach(p => p.classList.add('visible'));
})();
