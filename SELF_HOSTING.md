# Listalya RC3 — serveur maison
Installer une instance Supabase dédiée selon https://supabase.com/docs/guides/self-hosting/docker .
Utiliser un domaine HTTPS avec certificat reconnu par Android, reverse proxy compatible WebSocket et CORS pour le client Capacitor. Ne pas exposer PostgreSQL ou Studio publiquement. Configurer Auth, SMTP et les URLs publiques.
Sur une base neuve uniquement, après revue des droits, appliquer setup.sql, upgrade-081.sql, upgrade-080.sql, upgrade-082.sql. Ne pas exécuter sur Kadence ou Plankeo.
Dans Listalya, ouvrir les paramètres serveur, saisir l'URL racine HTTPS et la clé publishable ou anon. Ne jamais saisir service_role ou une clé secrète.
Les caches et sessions RC3 sont isolés par origine. Les anciens caches collaboratifs RC2 ne sont pas migrés automatiquement. Les listes locales restent conservées. Ne pas changer de serveur avec des opérations non synchronisées sans avoir vérifié leur état.
Qualification: tester Auth, REST, Realtime, droits RLS avec deux comptes, refus d'accès tiers, coupure serveur, reprise, redémarrage, accès Wi-Fi et mobile. Aucune base n'a été initialisée par ce lot.

Après upgrade-082.sql, appliquer upgrade-064.sql (métadonnées et édition des articles). Migration non exécutée ni qualifiée.

Après upgrade-064.sql, appliquer upgrade-065.sql pour la création atomique des listes partagées. Qualification RLS et RPC requise.
