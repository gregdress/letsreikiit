# Let’s Reiki It

Le dépôt regroupe le site, ses ressources et le parcours d’auto-soin. Le site se construit sans connexion à Mon Site IA.

## Travailler à deux

1. Une fois l’invitation acceptée, ouvrir le dépôt avec son propre compte GitHub et créer une branche pour la modification.
2. Modifier les pages dans `vitrine/`, les textes dans `src/editorial.json`, les articles dans `src/blog-content.json` ou les leçons dans `src/learning-content.json`.
3. Ouvrir une demande de fusion. Vérifier les changements et le résultat de la compilation avant de fusionner.
4. Fusionner dans `main`. Vercel publie automatiquement la nouvelle version sur [letsreikiit.com](https://letsreikiit.com) et www.letsreikiit.com si la compilation réussit. Un enregistrement direct sur `main` déclenche aussi la publication.

## Compilation et publication

Utiliser Node 24, puis `npm ci` et `npm run build`. Les fichiers publiables sont générés dans `public/`. Le projet Vercel `letsreikiit-publication` est relié au dépôt. Vérifier le résultat du déploiement dans GitHub avant de contrôler la page modifiée. Le dépôt est public. Ne jamais y déposer de jeton, de mot de passe, de données personnelles d’élèves ou de contenu confidentiel.

Sans stockage configuré, la progression reste locale au navigateur. Les comptes personnels nécessitent un stockage Blob privé dédié et la variable serveur BLOB_READ_WRITE_TOKEN. Ne jamais injecter cette valeur dans le code client. Les paiements et l’inscription aux e-mails restent en démonstration. Les DNS et Google Workspace sont indépendants du déploiement.
