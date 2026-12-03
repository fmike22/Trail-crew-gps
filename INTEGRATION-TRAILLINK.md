# Kit Trail Crew GPS → TrailLink

Ce dossier a été préparé pour une intégration **minimale**, sans modifier la transmission des positions ni l'authentification TrailLink.

## Demande au créateur

Sur la carte GPS existante, ajouter un seul bouton : **« 📍 Importer points d'assistance »**. Ce bouton permet de sélectionner un JSON exporté depuis Assistant / Roadbook de TRAIL CREW GPS. Les marqueurs apparaissent sur la carte déjà utilisée. En touchant un marqueur vert, on voit **« 🚴 Rejoindre en VTT »** et **« 🚗 Rejoindre en voiture »**, qui ouvrent Google Maps. Les marqueurs bleus sont indicatifs et n'offrent pas la navigation, leur accès n'étant pas confirmé.

## Fichiers disponibles

- `traillink-assistance.js` : module JavaScript autonome pour Leaflet ou Google Maps. Il se contente d'ajouter des points et des boutons de navigation.
- Export JSON produit par le bouton **« 📦 Préparer TrailLink (1 fichier JSON) »** dans la section Assistance / Roadbook de https://fmike22.github.io/Trail-crew-gps/
- Des exports GPX et KML restent disponibles si TrailLink sait déjà les importer.

## Installation très courte

Si TrailLink utilise **Leaflet** :
```html
<script src="https://fmike22.github.io/Trail-crew-gps/traillink-assistance.js"></script>
<div id="bouton-assistance"></div>
<script>
  // 'map' désigne l'instance Leaflet de TrailLink, déjà initialisée.
  TrailCrewAssistance.addImportButton({
    container: '#bouton-assistance',
    map: map,
    provider: 'leaflet'
  });
</script>
```

Si TrailLink utilise **Google Maps JavaScript** :
```html
<script src="https://fmike22.github.io/Trail-crew-gps/traillink-assistance.js"></script>
<div id="bouton-assistance"></div>
<script>
  // 'map' désigne l'instance Google Maps de TrailLink.
  TrailCrewAssistance.addImportButton({
    container: '#bouton-assistance',
    map: map,
    provider: 'google'
  });
</script>
```

Dans Google Apps Script, le créateur devra adapter l'emplacement du script et le nom de la variable de carte à son application, et vérifier les restrictions de chargement externe. Le module peut aussi être copié directement dans son code.

## Format JSON

```json
{
  "schema": "trail-crew-assistance/v1",
  "eventId": "identifiant-de-course",
  "exportedAt": "2026-12-03T08:00:00.000Z",
  "coordinateOrder": "lat,lon",
  "points": [
    {
      "id": "p1",
      "name": "Assistance km 18",
      "km": 18,
      "lat": 48.5,
      "lon": -2.7,
      "authorized": true,
      "pointType": "road_access",
      "eta": "10h45",
      "supplies": "eau",
      "notes": ""
    }
  ]
}
```

**L'exemple est fictif** : les véritables coordonnées proviennent du roadbook choisi au moment de l'export.

## Consignes de sécurité

- Ne pas changer les identifiants, les réglages OwnTracks ou les positions des coureurs.
- Import local du fichier, sans serveur intermédiaire.
- Les marqueurs verts utilisent les coordonnées d'accès routier explicitement confirmées ; les marqueurs bleus correspondent à des repères calculés sur la trace et ne permettent pas la navigation.
- Valider les autorisations et conditions de circulation sur le terrain. Le mode « vélo » de Google Maps ne garantit pas un chemin adapté au VTT.
- Ce fichier JSON est à partager uniquement avec les personnes qui doivent disposer du roadbook ; il peut contenir des informations pratiques sur la course.

## Critères d'acceptation

1. TrailLink continue à afficher les coureurs, avec leurs positions actuelles.
2. On peut importer un fichier JSON du roadbook sans reconfigurer TrailLink.
3. Les marqueurs bleus et verts apparaissent sur la même carte.
4. Le bouton « Rejoindre » ouvre Google Maps vers l'accès routier vert confirmé.
5. Les repères bleus ne proposent pas de navigation.
6. L'import d'un nouveau fichier remplace les marqueurs de l'ancien sans créer de doublons.

Si la carte de TrailLink repose sur une autre librairie, le créateur devra seulement adapter le rendu des marqueurs et les infobulles. Le format JSON et les liens de navigation restent identiques.
