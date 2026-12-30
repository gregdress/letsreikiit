# Let’s Reiki It

Le dépôt regroupe le site, ses ressources et le parcours d’auto-soin. Le site se construit sans connexion à Mon Site IA.

## Travailler à deux

1. Créer une branche GitHub pour la modification.
2. Modifier les pages dans `vitrine/`, les textes dans `src/editorial.json`, les articles dans `src/blog-content.json` ou les leçons dans `src/learning-content.json`.
3. Ouvrir une demande de fusion. Vérifier les changements et le résultat de la compilation avant de fusionner.
4. Grégory publie la version validée de main depuis son accès Vercel. Une fusion GitHub seule ne publie rien.

## Compilation et publication

Utiliser Node 24, puis `npm ci` et `npm run build`. Les fichiers publiables sont générés dans `public/`. Le projet Vercel est `letsreikiit-publication` dans l’équipe `dresskare`. Vérifier le code, notamment les fonctions et la configuration, avant de lancer `vercel deploy --prod --scope dresskare` depuis une copie liée à ce projet. Aucun jeton Vercel ne doit être ajouté au dépôt.

Sans stockage configuré, la progression reste locale au navigateur. Les comptes personnels nécessitent un stockage Blob privé dédié et la variable serveur BLOB_READ_WRITE_TOKEN. Ne jamais injecter cette valeur dans le code client. Les paiements et l’inscription aux e-mails restent en démonstration. Les DNS et Google Workspace sont indépendants du déploiement.
