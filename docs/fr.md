# Apple Santé

Les données Apple Santé (pas, rythme cardiaque, sommeil, poids...) dans Gladys, envoyées par l'application iPhone [Health Auto Export](https://www.healthyapps.dev/).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Apple Santé** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Accès : **cloud**. Health Auto Export envoie ses données vers une URL publique, relayée jusqu'à votre Gladys par **Gladys Plus**.

1. Dans l'onglet **Configuration**, collez votre clé d'API ouverte Gladys Plus dans le bloc des **webhooks** : Gladys affiche l'URL publique.
2. Dans Health Auto Export, créez une automatisation : type **API REST**, format **JSON**, collez l'URL, choisissez les métriques de santé et les entraînements, et l'agrégation **par jour**.
3. Lancez l'automatisation, puis appuyez sur **Vérifier le webhook** dans Gladys.

L'URL est un secret : quiconque la connaît peut envoyer des données à votre Gladys. Ne la partagez pas.

Option : **Valeur du rythme cardiaque** (minimum, moyenne ou maximum) quand l'export agrège le rythme cardiaque.

## Utilisation

Ajoutez l'appareil **Apple Santé** parmi les appareils découverts. Il a un capteur par mesure : pas, énergie active, distance marche + course, temps d'exercice, étages montés, sommeil (heures), rythme cardiaque, rythme cardiaque au repos, oxygène sanguin, fréquence respiratoire, poids, masse grasse, tension systolique et diastolique. Un capteur reste vide tant que l'application n'exporte pas cette mesure. L'énergie est en kcal, les distances en km, les poids en kg (convertis si l'application utilise des kJ, miles ou livres). Pas, énergie, distance, temps d'exercice et étages sont le total du dernier jour de l'export.

## Scènes et tableaux de bord

- **Déclencheur « Mesure de santé reçue »** : émis pour chaque mesure d'un export, avec les variables `metric` et `value`. Filtrez sur les mesures qui vous intéressent.
- **Déclencheur « Entraînement reçu »** : émis une fois par nouvel entraînement, avec `workout`, `duration_minutes`, `distance_km` et `energy_kcal`.
- **Action « Lire une mesure de santé »** : renvoie la dernière valeur reçue (`available`, `value`, `measured_at`) pour les actions suivantes de la scène. Après un redémarrage, les valeurs sont inconnues jusqu'au prochain export.
- **Widget « Résumé santé »** : tuiles en direct pour les pas, le rythme cardiaque, le sommeil et le poids, et l'heure du dernier export.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-apple-sante-health-auto-export/issues).
