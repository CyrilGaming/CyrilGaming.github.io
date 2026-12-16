// Envoie le formulaire par FormSubmit sans quitter la page.
(() => {
  const form = document.getElementById('formulaire');
  const etat = document.getElementById('etat');
  const bouton = form.querySelector('button');

  const MESSAGES = {
    fr: {
      envoi: 'Envoi en cours…',
      ok: 'Message envoyé. Je vous répondrai par e-mail.',
      erreur: 'Le message n’est pas parti. Réessayez, ou écrivez à alexandre.degras@gmail.com.',
    },
    en: {
      envoi: 'Sending…',
      ok: 'Message sent. I will reply by email.',
      erreur: 'Your message was not sent. Try again, or write to alexandre.degras@gmail.com.',
    },
  };
  const dire = cle => { etat.textContent = MESSAGES[document.documentElement.lang === 'en' ? 'en' : 'fr'][cle]; };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    bouton.disabled = true;
    etat.className = 'etat';
    dire('envoi');
    try {
      const rep = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await rep.json();
      if (!rep.ok || String(data.success) !== 'true') throw new Error(data.message);
      form.reset();
      etat.classList.add('ok');
      dire('ok');
    } catch (err) {
      console.error('Formulaire :', err);
      etat.classList.add('erreur');
      dire('erreur');
    } finally {
      bouton.disabled = false;
    }
  });
})();
