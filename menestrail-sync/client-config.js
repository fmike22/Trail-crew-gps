// Configuration publique de la synchronisation Ménestrail (projet dédié).
// Clé publishable uniquement : aucune clé secrète ou service_role ici.
// Ce fichier est préparatoire : le site existant reste en mode local
// tant que l'API d'écriture protégée et les tests multi-téléphones ne sont pas achevés.
window.MENESTRAIL_SUPABASE_CONFIG = Object.freeze({
  url: 'https://vrfxehwymwfsjaefcwsc.supabase.co',
  publishableKey: 'sb_publishable_dQ3LNcW6KWpd1EPHAzhAwA_qh9ioM5X',
  table: 'menestrail_passages',
  realtimeChannel: 'menestrail-passages'
});
