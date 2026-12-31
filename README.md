# Sonar des gemmes

Jeu de déduction pour navigateur : des gemmes sont cachées dans une mine, on envoie des ondes et on observe où elles ressortent et de quelle couleur. Solo, duel sur un même appareil, défi du jour et records.

**Jouer : https://ratchet83.github.io/sonar-des-gemmes/**

## Lancer le jeu sur son ordinateur

Le jeu doit passer par un petit serveur local : ouvrir `index.html` d'un double-clic ne marche pas.

```
npm start
```

Puis ouvrir http://localhost:8080. Cette commande utilise Python. Sous Windows, si `python3` n'est pas reconnu, lancer `python -m http.server 8080`.

Pour lancer les tests (Node 20 ou plus récent) :

```
npm test
```

## Installer le jeu sur un téléphone

- **iPhone :** ouvrir [le jeu](https://ratchet83.github.io/sonar-des-gemmes/) dans Safari, puis Partager > Sur l'écran d'accueil.
- **Android :** ouvrir [le jeu](https://ratchet83.github.io/sonar-des-gemmes/) dans Chrome, puis menu > Ajouter à l'écran d'accueil.

Les records sont gardés sur l'appareil, séparément pour chaque navigateur et pour l'app installée.
