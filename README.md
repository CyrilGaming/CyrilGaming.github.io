# Portfolio de Cyril Degras

Site statique en HTML, CSS et JavaScript, hébergé par GitHub Pages : https://cyrilgaming.github.io

- `index.html` : accueil, projets et parcours
- `contact.html` : formulaire, envoyé par [Web3Forms](https://web3forms.com)
- `js/ile.js` : l'île en voxels de l'accueil
- `js/site.js` : langue, mode nuit, onglets et apparition des parties

Les projets sont décrits dans `projet-*.html` (une page par projet) ; l'accueil n'affiche que leur image et leur nom.
Pour ajouter un projet : copier une page `projet-*.html`, la modifier, puis copier un bloc `<a class="carte">` dans `index.html`.
Pour ajouter une image : la mettre dans `images/` et remplacer le bloc `<span class="vignette vide">` par `<span class="vignette"><img src="images/..." alt="..."></span>`.
Le texte français est dans le HTML, sa traduction anglaise dans l'attribut `data-en` du même élément.
L'adresse https://cyrilgaming.github.io/?lang=en ouvre le site en anglais.
Pour changer l'adresse qui reçoit les messages, créer une clé sur web3forms.com et la coller dans le champ `access_key` de `contact.html`.

Polices : Bricolage Grotesque et Atkinson Hyperlegible Next (licence SIL OFL 1.1).
