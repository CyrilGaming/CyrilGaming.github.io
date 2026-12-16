// Envoie le formulaire par FormSubmit sans quitter la page.
(() => {
  const form = document.getElementById('formulaire');
  const etat = document.getElementById('etat');
  const bouton = form.querySelector('button');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    bouton.disabled = true;
    etat.className = 'etat';
    etat.textContent = 'Envoi en cours…';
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
      etat.textContent = 'Message envoyé. Je vous répondrai par e-mail.';
    } catch (err) {
      console.error('Formulaire :', err);
      etat.classList.add('erreur');
      etat.textContent = 'Le message n’est pas parti. Réessayez, ou écrivez à alexandre.degras@gmail.com.';
    } finally {
      bouton.disabled = false;
    }
  });
})();
