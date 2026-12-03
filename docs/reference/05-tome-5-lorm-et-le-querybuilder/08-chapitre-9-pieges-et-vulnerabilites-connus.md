---
title: "Chapitre 9 — Pièges et vulnérabilités connues"
sidebar_position: 8
---

Récapitulatif de tous les pièges rencontrés dans ce tome, avec leur statut.

| # | Méthode | Statut | Détail |
|---|---|---|---|
| 1 | `whereLike()`/`like()`/`_like()`/`like_()` | **paramétrées** | la valeur est liée, jamais interpolée dans le SQL (chapitre 3). |
| 2 | `whereIn()` (valeurs string) | **non échappé** | un tableau de valeurs venant d'un utilisateur reste injectable (chapitre 3) — valider/caster avant. |
| 3 | `whereBetween()` | **non échappé** | même réserve que `whereIn()` (chapitre 3). |
| 4 | `where($col, $operateur_inconnu, $val)` | comportement de la librairie | un opérateur absent de la liste reconnue ignore silencieusement `$val` et lie l'opérateur lui-même comme paramètre (chapitre 3) — toujours vérifier la liste avant d'utiliser un opérateur. |
| 5 | Relations `ManyToOne` | documenté, pas une anomalie | hydratation paresseuse par défaut (chapitre 4) — `with()` requis pour les colonnes au-delà de l'id. |
| 6 | `getInstance()`/`first()`/`find($id)` sur 0 résultat | documenté, pas une anomalie | renvoient une entité **vide**, jamais `null` — toujours `if ($x && $x->getId())`, jamais `if ($x)` seul (chapitre 5). |
| 7 | `whereRaw()` / `where_str()` | duplication | deux méthodes strictement identiques — n'utiliser ni l'une ni l'autre avec une valeur non maîtrisée (chapitre 3). |

:::warning Piège
**Règle pratique qui découle des lignes 2 et 3.** Toute valeur venant d'une
requête HTTP (paramètre GET/POST, en-tête) qui doit entrer dans un
`whereIn()` ou un `whereBetween()` doit être validée/castée **avant**
(`(int)`, ou vérifiée contre une liste blanche) plutôt que passée telle
quelle — le query builder ne le fait pas à sa place sur ces deux méthodes
précises, contrairement à `where()`/`whereLike()`/`whereGroup()`.
:::
