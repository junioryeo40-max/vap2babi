# PROJET : VAP2BABI, site de vente de puffs avec commande via WhatsApp

## 1. Contexte
Je vends des puffs à Abidjan (Côte d'Ivoire). Mes clients me contactent sur WhatsApp. Je leur envoie le lien du site VAP2BABI. Ils y voient les produits disponibles, passent commande eux-mêmes et paient un dépôt de 1000 FCFA pour valider la commande.

Le site doit être :
- entièrement en français, prix en FCFA ;
- très simple et rapide ;
- pensé d'abord pour le téléphone (connexion parfois lente).

## 2. Deux parties à créer
- **A. Le site client** (public)
- **B. L'interface admin** (privée, protégée par mot de passe, réservée à moi)

---

## 3. Site client (public)

### 3.1 Accueil et catalogue
- Nom : **VAP2BABI**, design moderne sombre avec touches néon.
- Au premier accès, un écran de confirmation d'âge (« J'ai 18 ans ou plus ») avant d'afficher le catalogue. Mention « Réservé aux personnes majeures (18+) » visible.
- Message d'accueil modifiable depuis l'admin.
- Grille des produits disponibles aujourd'hui : photo, nom, goût / description courte, prix en FCFA.
- Les produits épuisés apparaissent grisés avec la mention « Épuisé » (non commandables).
- Bouton « Ajouter au panier » avec choix de la quantité (impossible de dépasser le stock).
- Icône panier visible en permanence, avec le nombre d'articles.

### 3.2 Panier et formulaire de commande
Récapitulatif (produits, quantités, sous-total), puis formulaire :
- Nom et prénom
- Numéro de téléphone / WhatsApp
- **Zone de livraison** (liste déroulante, voir 3.2 bis)
- Quartier
- Point de repère (ex. : « près de la pharmacie », « derrière l'école »)

Tous les champs sont obligatoires.

### 3.2 bis Frais de livraison par zone
Le client choisit sa zone, et les frais de livraison s'ajoutent automatiquement au total :

| Zone | Frais de livraison |
|---|---|
| Bingerville | 1000 FCFA |
| Abatta | 1500 FCFA |
| Cocody | 2000 FCFA |
| Angré | 2000 FCFA |
| Yopougon | 3000 FCFA |

- Le récapitulatif affiche : sous-total produits + frais de livraison = **total**.
- Seules ces zones sont livrées. Si le client n'est dans aucune zone, afficher : « Votre zone n'est pas dans la liste ? Contactez-nous sur WhatsApp » (bouton wa.me).
- Dans l'admin, je peux ajouter, modifier ou supprimer une zone et changer son prix.

### 3.3 Dépôt de validation (1000 FCFA)
- Pour valider sa commande, le client fait un dépôt de 1000 FCFA (montant modifiable dans l'admin).
- Afficher clairement mes numéros de paiement : Wave, Orange Money, MTN Money, Moov Money (modifiables dans l'admin).
- Le client indique le numéro avec lequel il a payé et peut envoyer une capture d'écran de la preuve de paiement.
- Le dépôt est **déduit du total** (il n'est pas payé en plus). Le reste est payé à la livraison.
- Afficher clairement dans le récapitulatif et sur la page de confirmation :
  - Sous-total produits
  - + Frais de livraison (selon la zone)
  - = Total
  - − Dépôt payé : 1000 FCFA
  - = **Reste à payer à la livraison**
- Exemple : puff à 5000 + livraison Cocody 2000 = 7000 FCFA. Dépôt 1000, donc 6000 FCFA à payer à la livraison.

### 3.4 Créneaux de livraison automatiques
Deux livraisons par jour : **13h00** et **18h00**. Le créneau est calculé automatiquement selon l'heure de la commande (fuseau Africa/Abidjan) :

| Heure de la commande | Livraison |
|---|---|
| Avant 11h00 | Aujourd'hui à 13h00 |
| Entre 11h00 et 16h00 | Aujourd'hui à 18h00 |
| Après 16h00 | Demain à 13h00 |

Les heures limites (11h00 et 16h00) sont modifiables dans l'admin.

### 3.5 Page de confirmation
Après la commande, afficher :
- le numéro de commande (court, ex. VAP-0042) ;
- le récapitulatif : sous-total, frais de livraison, total, dépôt et reste à payer à la livraison ;
- le créneau, ex. : « Votre commande sera livrée aujourd'hui à 18h00 » ;
- le statut : « En attente de validation du dépôt » ;
- les instructions pour le dépôt ;
- un bouton « Me contacter sur WhatsApp » (lien wa.me) avec un message pré-rempli contenant le numéro de commande.

---

## 4. Interface admin (privée)
Accès sur `/admin` avec identifiant + mot de passe. Doit être facile à utiliser depuis mon téléphone.

### 4.1 Produits et stock (mis à jour chaque jour)
- Ajouter un produit : photo (prise ou choisie depuis le téléphone, compressée automatiquement), nom, goût / description, prix, quantité en stock.
- Modifier ou supprimer un produit.
- Changer rapidement le prix et le stock (boutons + / −).
- Activer / désactiver un produit en un clic (« disponible aujourd'hui » / « indisponible »).
- Le stock diminue automatiquement quand je valide une commande ; à 0, le produit passe en « Épuisé ».
- Si une commande validée est annulée, le stock est remis.

### 4.2 Commandes
- Liste des commandes avec filtres : En attente, Validées, Livrées, Annulées.
- Détail d'une commande : infos client, produits, frais de livraison, total, reste à encaisser à la livraison, zone / quartier / repère, créneau, preuve de paiement.
- Boutons : « Valider le dépôt », « Marquer comme livrée », « Annuler ».
- Bouton pour écrire directement au client sur WhatsApp.
- Alerte visible (badge + son) quand une nouvelle commande arrive.
- Vue « Livraisons du jour » séparée en créneau 13h et créneau 18h, regroupée par zone pour organiser la tournée.

### 4.3 Paramètres
- Montant du dépôt (1000 FCFA par défaut)
- Zones de livraison et leurs frais
- Numéros Wave / Orange Money / MTN Money / Moov Money
- Mon numéro WhatsApp
- Heures limites des créneaux
- Message d'accueil du site
- Ouvrir / fermer la boutique (ex. : « Fermé aujourd'hui »)

---

## 5. Contraintes techniques
- Responsive, mobile d'abord, chargement rapide, images compressées.
- Stack simple et gratuite ou peu chère à héberger : **Next.js + Supabase** (base de données, stockage des photos, connexion admin), hébergement **Vercel**.
- Base de données : produits, commandes, lignes de commande, zones de livraison, paramètres.
- Admin sécurisé (mot de passe fort, routes admin protégées côté serveur).
- Le stock et les prix sont toujours vérifiés côté serveur au moment de la commande (le client ne peut pas modifier un prix).
- Fuseau horaire : Africa/Abidjan (GMT).

## 6. Livrables attendus
1. Le code complet du site et de l'admin.
2. Les instructions pour installer et lancer le projet sur mon ordinateur (Windows), étape par étape, pour un débutant.
3. Les instructions pour créer le compte Supabase et le compte Vercel, et mettre le site en ligne avec un nom de domaine (ex. vap2babi.com).
4. Des produits d'exemple pour tester.
