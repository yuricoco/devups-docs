---
title: "Chapitre 2 — Lire une entité : les points d'entrée statiques"
sidebar_position: 1
---

Toute entité (`class Ticket extends Model`) hérite de `ModelTrait`, qui
expose ces méthodes statiques directement sur le nom de l'entité :

| Méthode | Rôle | Retour sur 0 résultat |
|---|---|---|
| `Entity::find($id)` | lecture par id (ou tableau d'ids/de conditions) | entité **vide** (jamais `null`), sauf id un tableau numérique → `[]` |
| `Entity::findOrNull($id)` | comme `find()` mais nullable | `null` |
| `Entity::findrow($id)` | comme `find()`, forme historique | entité vide |
| `Entity::where($col, $op, $val)` | fabrique un `QueryBuilder` déjà filtré | — (chaîner `->get()`/`->firstOrNull()`/…) |
| `Entity::first()` | premier enregistrement (sans filtre) | entité vide |
| `Entity::firstOrNull()` | idem, nullable | `null` |
| `Entity::firstOrCreate($constraint, $data)` | lit ou crée si absent | — (crée toujours quelque chose) |
| `Entity::firstOrNew($constraint, $data)` | lit ou instancie (sans insérer) | — |
| `Entity::count($col = null, $val = null)` | `COUNT(*)` filtré ou non | `int` |
| `Entity::create([...])` / `Entity::create([...], [...])` | insertion(s), retourne le(s) id(s) | — |
| `Entity::initQb($defaultjoin = true)` | `QueryBuilder` vierge sur cette entité, prêt à chaîner le chapitre 3 | — |
| `Entity::lazyloading($order = "")` | listing paginé/filtré de l'API générique (voir le tome FrontController & API) | — |

`Entity::where(...)` est le point d'entrée le plus utilisé au quotidien : il
équivaut à `Entity::initQb()->where(...)` et retourne un `QueryBuilder` sur
lequel chaîner tout le chapitre 3.

`$defaultjoin = false` (sur `initQb()`, ou le 3ᵉ argument du constructeur
`QueryBuilder`) désactive les `LEFT JOIN` automatiques des relations
`ManyToOne` (chapitre 4) — utile pour une requête qui n'a besoin d'aucune
relation, où le `JOIN` serait juste du bruit.
