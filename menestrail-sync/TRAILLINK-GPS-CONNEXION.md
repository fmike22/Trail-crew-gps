# Connexion TrailLink Live → Assistant Ménestrail (GPS)

## État au 4 décembre 2026

L'Assistant contient maintenant un lecteur GPS facultatif, un calcul de position sur la trace et une estimation d'heure de passage à chaque point d'assistance. **Ce module n'est pas encore connecté aux positions réelles de TrailLink** : le Google Apps Script TrailLink ne nous a pas fourni d'API de lecture exploitable.

Le bouton existant « Ouvrir TrailLink Live », les 28 accès validés, les horaires Garmin et le suivi partagé manuel restent inchangés.

## Contrat du flux à exposer par TrailLink

TrailLink doit exposer un endpoint HTTPS **autorisé** renvoyant du JSON lisible par le navigateur (CORS configuré pour https://fmike22.github.io), par exemple :

```json
{
  "positions": [
    {"runner_id":"gurvan","lat":48.3500,"lon":-2.6400,"timestamp":"2026-12-05T07:15:00Z"},
    {"runner_id":"tom","lat":48.3500,"lon":-2.6400,"timestamp":"2026-12-05T07:15:00Z"},
    {"runner_id":"romain","lat":48.3500,"lon":-2.6400,"timestamp":"2026-12-05T07:15:00Z"}
  ]
}
```

Données fictives, ne représentant aucune position de course.

- Identifiants exacts : `gurvan`, `tom`, `romain`.
- `lat`, `lon` en degrés décimaux ; `timestamp` ISO 8601 avec fuseau.
- Lire la dernière position valide de chaque coureur, sans réécrire les positions sources et sans toucher à OwnTracks.
- Le lecteur interroge le flux toutes les 20 secondes **si** une adresse a été configurée sur le téléphone. Un signal de plus de 3 minutes n'est pas utilisé pour les ETA.
- Les passages GPS estimés ne doivent pas cocher « Vu passer » ni modifier la table `menestrail_passages`.

## Confidentialité

Les positions GPS en direct sont sensibles. Ne pas rendre le flux lisible par tous les visiteurs anonymes de GitHub Pages. Limiter l'accès aux accompagnateurs consentis, par authentification ou autorisation côté TrailLink. **CORS seul n'est pas une protection contre l'accès non autorisé.** Ne pas incorporer une clé secrète dans les fichiers publics ni dans l'URL.

L'adresse du flux est configurée localement dans le téléphone via l'Assistant. Un service incompatible avec CORS, un flux nécessitant une connexion par cookies sur un autre domaine, ou un endpoint non-JSON ne fonctionnera pas avec ce lecteur générique ; dans ce cas, prévoir une passerelle autorisée côté serveur.

## Calcul d'heure estimée

Le navigateur projette la dernière position sur la polyline GPX simplifiée, puis ajuste la prévision Garmin/UTMB en fonction de l'avancement. Le kilométrage est **approximatif** : la version de carte simplifiée mesure moins que la trace originale ; ne jamais déduire une barrière horaire officielle ni une position certaine du seul calcul GPS.

Les positions hors trace (plus de 300 m), manifestement régressives ou trop anciennes sont ignorées. La dernière observation d'un accompagnateur reste la référence pour un passage réel. En l'absence de GPS, l'Assistant retrouve les prévisions Garmin/UTMB et les éventuels décalages de passages observés.

## Activation lorsqu'un flux autorisé existe

1. Ouvrir l'Assistant Ménestrail.
2. Développer « Estimations GPS TrailLink · connexion facultative ».
3. Renseigner l'adresse HTTPS du flux JSON **sans identifiant ou secret dans l'URL**.
4. Appuyer sur « Connecter les positions » et vérifier que les noms et positions récentes sont affichés.
5. Contrôler sur deux téléphones ; comparer les estimations avec un passage réellement constaté.

Tant qu'aucun flux n'est disponible, ne rien saisir : les fonctions actuelles d'assistance restent pleinement opérationnelles.
