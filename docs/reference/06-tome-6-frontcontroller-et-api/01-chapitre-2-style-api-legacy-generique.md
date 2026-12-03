---
title: "Chapitre 2 — Style API legacy (générique)"
sidebar_position: 1
---

Routes de la forme :

```
POST   /create/<entite>
PUT    /update/<entite>?id=<id>
DELETE /delete/<entite>?id=<id>
GET    /detail/<entite>?id=<id>
GET    /lazyloading/<entite>
POST   /upload/<entite>?id=<id>
```

Dispatchées par un `Router` applicatif (par exemple une classe `WebService`
dérivée de `Router`) dont la méthode `systemServe()` fait un `switch` sur le
segment d'action (`create`/`update`/`delete`/`detail`/`lazyloading`/`upload`)
et appelle directement la méthode `*Core()` correspondante sur
`FrontController` (chapitre 1) — **aucune règle métier n'est appliquée**,
c'est du CRUD brut sur la table.

## 2.1 L'entité doit être déclarée

L'entité doit figurer dans une carte `$public_access` (`'<entite>' =>
<Entite>::class`) côté routeur applicatif. Une entité absente de cette carte
fait échouer la résolution (*"entity X has no public access"*) — ce chemin
ne l'expose pas du tout, dans un sens comme dans l'autre.

## 2.2 Forme du payload

JSON générique :

```json
{ "entity": { "field": "value", "relation.id": 3 } }
```

Pour un upload, `multipart/form-data` avec des clés `<entite>_form[field]`
plutôt que le payload JSON ci-dessus.

## 2.3 Piège n°1 — un filtre à plat sur une colonne de jointure ne filtre pas

:::warning Piège
`?relation_id=X` sur `/lazyloading/<entite>` **ne filtre rien** : la requête
renvoie la table entière sans avertissement. Le moteur de filtre dynamique
(chapitre 5) n'active un filtre que si la clé porte un **opérateur
explicite** (`:eq`, `:gt`, etc.) ET que le filtrage dynamique est lui-même
activé par `dfilters=on`. Le filtre qui fonctionne réellement est :

```
?dfilters=on&relation.field:eq=X
```

(`relation.field` avec un point déclenche une jointure ; `relation_id` seul,
sans point ni opérateur, est juste ignoré par le switch de filtre.)
:::

## 2.4 Piège n°2 — pagination silencieuse

:::warning Piège
`/lazyloading/<entite>` est **paginé par défaut** (`per_page = 30`). Les
paramètres de pagination corrects sont `?next=<page>&per_page=<taille>` —
**pas** `?page=`. La réponse a la forme :

```json
{ "nb_element": 142, "per_page": 30, "current_page": 1, "next": 2, "remain": 1, "listEntity": [...] }
```

Pour tout récupérer, boucler en incrémentant `next` tant que `remain` est
vrai (non nul/non faux) — voir le chapitre 5 pour le détail exact du calcul
de `next` et `remain`.
:::

## 2.5 Entités d'argent / sensibles : fermer le chemin générique

Le chemin générique contourne **entièrement** les `FrontController` dédiés
(chapitre 3) et leurs règles métier (vérification de propriété au-delà de
`$ownerColumn`, contrôles spécifiques à l'écriture d'argent, etc.) :
`createCore`/`updateCore`/`deleteCore`/`detailCore`/`ll()` ne savent faire
que du CRUD brut, sans connaître la sémantique métier de l'entité.

:::note À retenir
Pour une entité qui touche à de l'argent, à des identifiants, ou à des
données personnelles, la question à se poser n'est pas seulement « est-elle
protégée par un jeton ? » mais « quelqu'un avec *n'importe quel* jeton
valide peut-il lire/modifier/supprimer la ligne de *quelqu'un d'autre* par ce
chemin ? » — `authorization()` répond à la première question, pas à la
seconde. Si la réponse à la seconde question est oui et que ce n'est pas
voulu, le plus sûr est de fermer entièrement ce chemin pour l'entité (au
niveau du routeur applicatif, pas dans le framework partagé) plutôt que de
corriger au cas par cas.
:::
