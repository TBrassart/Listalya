# Listalya — v0.9.0 RC6

Application Android de listes collaboratives, auparavant nommée **Listéo**.

- Nom et identifiant Android : `Listalya` / `fr.listalya.app`.
- Frontend React, TypeScript, Vite et Capacitor.
- Listes locales sans compte, données conservées via la clé historique `listeo.v1`.
- Listes partagées prévues via un projet Supabase **dédié** (à créer).
- Logo officiel fourni par le propriétaire dans `public/logo.png`. Les sources du visuel d'origine en haute définition sont disponibles dans l'archive de livraison.

## Installation

```bash
npm install
npm test
npm run build
npm run dev
```

## Android

```bash
npm run android:init
npm run android:sync
cd android && ./gradlew assembleDebug
```

Le workflow GitHub Actions `.github/workflows/android.yml` compile l'APK debug et publie le fichier dans les *artifacts* de l'exécution. Pour les icônes Android, `scripts/prepare-assets.mjs` produit automatiquement les images de tailles adaptées depuis le logo officiel.

## Supabase (à venir)

Créer un projet Supabase dédié à Listalya, puis après revue de sécurité exécuter :

1. `setup.sql`
2. `upgrade-081.sql`
3. `upgrade-080.sql`
4. `upgrade-082.sql`

Vérifier RLS et RPC avec deux comptes distincts. Ajouter les variables de dépôt `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` (publishable, **jamais service_role**). Sans elles, l'application reste utilisable en mode local.

## État de validation

La compilation Android, la sécurité RLS et la synchronisation réelle doivent être qualifiées avant publication. Le renommage du package Android ne migre pas automatiquement les données d'une ancienne installation sous `fr.listeo.app`. Les anciennes clés locales `listeo.*` sont conservées intentionnellement.

## RC6
Sauvegardes JSON des listes locales uniquement (import par ajout, sans écrasement), modèles, suggestions locales, QR d'invitation généré localement et lecture depuis une image. Voir SELF_HOSTING.md pour le serveur. Les tests Android et la synchronisation réelle restent à qualifier. Les exports WebView Android doivent être vérifiés sur appareil.
