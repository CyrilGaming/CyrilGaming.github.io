// Envoie le formulaire par Web3Forms sans quitter la page.
// Si l'envoi échoue, le visiteur peut envoyer le même message depuis sa messagerie.
(() => {
  const ADRESSE = 'alexandre.degras@gmail.com';
  const ATTENTE = 15000; // millisecondes
  const form = document.getElementById('formulaire');
  const etat = document.getElementById('etat');
  const bouton = form.querySelector('button');
  const MESSAGES = {
    fr: {
      envoi: 'Envoi en cours…',
      ok: 'Message envoyé. Je vous répondrai par e-mail.',
      erreur: 'L’envoi n’a pas pu être confirmé. Votre message est toujours dans le formulaire.',
      messagerie: 'L’envoyer depuis ma messagerie',
      sujet: 'Message depuis le portfolio',
    },
    en: {
      envoi: 'Sending…',
      ok: 'Message sent. I will reply by email.',
      erreur: 'Delivery could not be confirmed. Your message is still in the form.',
      messagerie: 'Send it from my email app',
      sujet: 'Message from your portfolio',
    },
  };
  const textes = () => MESSAGES[document.documentElement.lang === 'en' ? 'en' : 'fr'];

  function echec() {
    const t = textes();
    const corps = `${form.elements.message.value}\n\n${form.elements.name.value}\n${form.elements.email.value}`;
    const lien = document.createElement('a');
    lien.href = `mailto:${ADRESSE}?subject=${encodeURIComponent(t.sujet)}&body=${encodeURIComponent(corps)}`;
    lien.textContent = t.messagerie;
    etat.className = 'etat erreur';
    etat.replaceChildren(t.erreur, document.createElement('br'), lien);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    bouton.disabled = true;
    etat.className = 'etat';
    etat.textContent = textes().envoi;
    const arret = new AbortController();
    const minuteur = setTimeout(() => arret.abort(), ATTENTE);
    try {
      const donnees = Object.fromEntries(new FormData(form));
      if (donnees.access_key === 'COLLE_TA_CLE_ICI') throw new Error('Clé Web3Forms manquante dans contact.html');
      const rep = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(donnees),
        signal: arret.signal,
      });
      const data = await rep.json();
      if (!rep.ok || data.success !== true) throw new Error(data.message || rep.status);
      form.reset();
      etat.className = 'etat ok';
      etat.textContent = textes().ok;
    } catch (err) {
      console.error('Formulaire :', err);
      echec();
    } finally {
      clearTimeout(minuteur);
      bouton.disabled = false;
    }
  });
})();
