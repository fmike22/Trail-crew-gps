# TRAIL CREW GPS

Interface de préparation de courses, invitation des coureurs et consentement OwnTracks.

## Publication

Dans GitHub, ouvrir **Settings → Pages → Build and deployment** puis sélectionner **Deploy from a branch**, **main** et **/(root)**, puis **Save**.

L'adresse attendue après confirmation de GitHub est `https://fmike22.github.io/Trail-crew-gps/`.

Après publication, configurer dans Supabase (projet `mwelumqhebvmwjurpjiw`), **Authentication → URL Configuration** : **Site URL** sur cette adresse HTTPS et ajouter cette même adresse dans **Redirect URLs**.

Ne jamais copier de jeton d'invitation OwnTracks dans ce dépôt public.

**Attention :** prototype. La visualisation GPS en direct, la purge des historiques, la validation de la fiabilité et les tests de sécurité restent à terminer. Ne pas utiliser comme suivi unique pour l'assistance d'une course.
