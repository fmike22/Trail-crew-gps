# Synchronisation Ménestrail — préparation isolée

Statut : **préparation seulement ; non déployé**. Le site GitHub Pages garde son comportement local jusqu'à l'activation d'un NOUVEAU projet Supabase dédié.

## Règles
- Lecture publique des 28 × 3 passages (aucune connexion requise).
- Écriture par un lien distinct réservé aux accompagnateurs, comportant une clef d'édition aléatoire forte. Aucun code secret dans GitHub ou dans la page HTML publique.
- Les détenteurs du **même lien public** peuvent consulter ; un lien de contribution séparé est nécessaire pour éviter la fraude par n'importe quel visiteur.
- Un passage = coureur, km, heure, pseudonyme de l'accompagnateur. Aucune géolocalisation en direct ni donnée de santé.
- Validation du point dès le premier passage ; annulation possible, avec confirmation.
- Les heures de trois coureurs restent distinctes. Les 28 coordonnées vertes ne sont jamais modifiées par la synchronisation.
- Sur perte de réseau, ne jamais prétendre avoir synchronisé une observation non confirmée. Prévoir une file d'attente et résolution explicite de conflits.
- Limiter les écritures à 28 km × 3 coureurs et contrôler le débit dans l'API ; conserver un journal des modifications et possibilité de révoquer le lien contributeur.

## Préparation côté Supabase
1. Créer un **nouveau projet Ménestrail** dans l'organisation choisie par le propriétaire ; ne pas réutiliser TRAIL CREW GPS, Peloton Performance Club ni FMTR.
2. Appliquer et tester `schema.sql` avec RLS ; vérifier une lecture anon réussie et les 3 opérations d'écriture anon refusées.
3. Déployer une Edge Function de contribution avec contrôle serveur de clef, validation des paramètres, restriction d'origine CORS, limite de débit, protection des annulations, suivi des modifications.
4. Mettre la clef sensible dans les **secrets Supabase**, jamais dans GitHub ni en JavaScript public. Générer un vrai secret aléatoire.
5. Intégrer le client Realtime à l'assistant uniquement après test complet et mise à disposition du lien contributeur aux accompagnateurs autorisés.
6. Tester sur deux téléphones : un enregistrement sur A apparaît sur B ; annulation ; déconnexion réseau ; droits anon ; actualisation du site.

## Note de sécurité
Le droit d'écriture pour **toute personne possédant le même lien public** permettrait aussi à un inconnu ayant reçu/transmis ce lien de modifier les heures. Il n'existe pas de protection fiable par simple bouton caché. Deux liens (public et contributeur) constituent le compromis minimal sans compte personnel.
