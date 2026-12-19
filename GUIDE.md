# VAP2BABI : guide d'installation et de mise en ligne

Ce guide est fait pour quelqu'un qui débute. Suis les étapes dans l'ordre.

---

## Partie 1 : Tester le site sur ton ordinateur

Node.js est déjà installé et le projet est prêt.

1. Ouvre **PowerShell** dans le dossier `VAP2BABI` (dans l'Explorateur : clic droit dans le dossier > « Ouvrir dans le Terminal »).
2. Tape :
   ```
   npm run dev
   ```
3. Ouvre ton navigateur sur **http://localhost:3000** : c'est le site client.
4. L'admin est sur **http://localhost:3000/admin**. Le mot de passe de test est dans le fichier `.env.local`, à la ligne `ADMIN_PASSWORD=`.
5. Pour arrêter le site : `Ctrl + C` dans PowerShell.

En mode test, les données (produits, commandes, photos) sont enregistrées dans le dossier `data/`. Pour tout remettre à zéro, supprime ce dossier.

---

## Partie 2 : Mettre le site en ligne (gratuit)

Il faut 3 comptes gratuits :
- **GitHub** : il garde ton code.
- **Supabase** : la base de données et les photos.
- **Vercel** : il fait tourner le site sur internet.

### Étape A : Créer la base de données Supabase

1. Va sur **supabase.com**, crée un compte, puis clique sur **New project**.
   - Nom : `vap2babi`
   - Mot de passe de la base : choisis-en un et note-le.
   - Région : la plus proche (ex. *West EU*).
2. Attends 1 à 2 minutes que le projet soit prêt.
3. Dans le menu de gauche, ouvre **SQL Editor** puis **New query**.
4. Ouvre le fichier `supabase/schema.sql` de ce projet, copie **tout** son contenu, colle-le et clique sur **Run**. Ce script crée les tables, les espaces photos, les zones de livraison et 3 produits d'exemple.
5. Va dans **Project Settings > API** (ou **Data API / API Keys**) et copie :
   - le **Project URL** (ex. `https://abcd1234.supabase.co`) ;
   - la clé **service_role** (clique sur « Reveal »).

   ⚠️ La clé `service_role` est secrète : ne la partage jamais et ne la mets jamais dans un message.

### Étape B : Mettre le code sur GitHub

1. Crée un compte sur **github.com**.
2. Clique sur **New repository**, nomme-le `vap2babi`, coche **Private**, puis clique sur **Create repository**.
3. Dans PowerShell, dans le dossier VAP2BABI, tape une commande à la fois. Remplace `TON-PSEUDO` par ton pseudo GitHub :
   ```
   git init
   git add .
   git commit -m "Site VAP2BABI"
   git branch -M main
   git remote add origin https://github.com/TON-PSEUDO/vap2babi.git
   git push -u origin main
   ```
   Le fichier `.env.local` (ton mot de passe) et le dossier `data/` ne sont **pas** envoyés : c'est voulu.

### Étape C : Mettre en ligne avec Vercel

1. Va sur **vercel.com** et clique sur **Sign up**, puis **Continue with GitHub**.
2. Clique sur **Add New > Project**, choisis `vap2babi`, puis **Import**.
3. Ouvre **Environment Variables** et ajoute ces 4 variables :

   | Nom | Valeur |
   |---|---|
   | `ADMIN_PASSWORD` | ton mot de passe admin : long, avec chiffres et lettres, **différent** de celui de test |
   | `SESSION_SECRET` | une longue suite de lettres et chiffres au hasard (au moins 32 caractères) |
   | `SUPABASE_URL` | le Project URL copié à l'étape A |
   | `SUPABASE_SERVICE_ROLE_KEY` | la clé service_role copiée à l'étape A |

4. Clique sur **Deploy**. Au bout de 1 à 2 minutes, ton site est en ligne, par exemple sur `vap2babi.vercel.app`.
5. Va sur `ton-site.vercel.app/admin`, connecte-toi, puis :
   - dans **Paramètres** : mets tes vrais numéros Wave / Orange / MTN / Moov et ton numéro WhatsApp (format `225` + ton numéro, ex. `2250701020304`) ;
   - dans **Produits** : supprime les exemples et ajoute tes vraies puffs avec leurs photos.

**Pour modifier le site plus tard :** refais `git add .`, `git commit -m "modif"` puis `git push`. Vercel met le site à jour tout seul.

### Étape D : Ton nom de domaine (ex. vap2babi.com)

1. Achète le domaine chez un registraire (ex. Namecheap, OVH, GoDaddy), environ 10 € par an. Tu peux aussi l'acheter directement dans Vercel (**Domains > Buy**).
2. Dans Vercel, ouvre ton projet, puis **Settings > Domains**, tape `vap2babi.com` et clique sur **Add**.
3. Vercel t'affiche 1 ou 2 réglages DNS (un enregistrement **A** et/ou **CNAME**). Recopie-les dans l'espace DNS de ton registraire.
4. Attends de quelques minutes à quelques heures. Le site est alors accessible sur `https://vap2babi.com`, avec le cadenas HTTPS fourni automatiquement.

---

## Partie 3 : Utilisation au quotidien

**Chaque matin (Admin > Produits & stock) :**
- Mets à jour le stock avec les boutons − / +.
- Décoche « Disponible » pour cacher un produit sans le supprimer.
- « + Ajouter un produit » : prends la photo directement avec ton téléphone. Elle est compressée automatiquement.

**Quand une commande arrive (Admin > Commandes) :**
1. Elle apparaît dans « En attente ». Une bannière rose et un son te préviennent (touche d'abord « Activer le son »). La page se met à jour toute seule toutes les 15 secondes.
2. Vérifie que tu as bien reçu les 1000 FCFA (le numéro de paiement et la capture sont affichés), puis touche **Valider le dépôt**. Le stock baisse automatiquement.
3. Le bouton **WhatsApp** ouvre une conversation avec le client et un message déjà écrit.
4. Après la livraison, touche **Marquer comme livrée**.
5. **Annuler** remet les puffs en stock si la commande avait été validée.

**Avant chaque tournée (Admin > Livraisons du jour) :** les commandes sont classées par créneau (13h / 18h) puis par zone, avec le montant total à encaisser.

**Pour fermer la boutique un jour :** Admin > Paramètres, décoche « Boutique ouverte ». Les clients voient les produits mais ne peuvent plus commander.

**Le lien à envoyer sur WhatsApp :** l'adresse de ton site (ex. `https://vap2babi.com`). Astuce : mets-le dans ton message d'accueil automatique WhatsApp Business.

---

## Règles de livraison (modifiables dans Paramètres)

| Heure de la commande | Livraison |
|---|---|
| Avant 11h00 | Aujourd'hui à 13h00 |
| Entre 11h00 et 16h00 | Aujourd'hui à 18h00 |
| Après 16h00 | Demain à 13h00 |

Zones : Bingerville 1000 · Abatta 1500 · Cocody 2000 · Angré 2000 · Yopougon 3000 FCFA.
Le dépôt de 1000 FCFA est déduit du total. Le client paie le reste à la livraison.

---

## Organisation du code (pour un développeur)

- `app/` : les pages (`/`, `/panier`, `/commande/[id]`, `/admin/...`) et les API (`app/api/...`).
- `components/` : l'interface du site client, et `components/admin/` pour l'admin.
- `lib/slots.ts` : le calcul des créneaux (fuseau Africa/Abidjan).
- `lib/orders.ts` : la validation, la livraison et l'annulation (avec le stock).
- `lib/db/` : les données. Elles sont stockées en local dans `data/` si Supabase n'est pas configuré, sinon dans Supabase.
- `supabase/schema.sql` : le script de la base de données.
