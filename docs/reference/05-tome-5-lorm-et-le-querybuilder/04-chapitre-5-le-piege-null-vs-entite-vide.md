---
title: "Chapitre 5 — Résultats : le piège null vs entité vide"
sidebar_position: 4
---

C'est le piège le plus coûteux de toute la couche d'accès. Deux familles de
méthodes terminales, avec un comportement différent sur « aucun résultat » :

| Méthode | 0 résultat |
|---|---|
| `->get()` | tableau vide `[]` |
| `->getInstance()` / `->first()` | **objet entité VIDE** (`new $this->objectName`, jamais `null`) |
| `->firstOrNull()` | `null` |
| `Entity::find($id)` (id scalaire) | objet entité VIDE |
| `Entity::findOrNull($id)` | `null` |
| `->getRows($callback)` | tableau de lignes brutes (pas d'hydratation d'entité) |
| `->getValue()` / `->count()` / `->sum()` / `->avg()` / `->max()` | valeur scalaire (`0`/`null` selon le cas SQL) |

:::warning Piège
Après un `find()`/`getInstance()`/`first()` **sans** le suffixe `OrNull`, ne
jamais tester `if ($entity)` seul — un objet PHP est toujours *truthy*,
entité vide ou pas. Le test correct est `if ($entity && $entity->getId())`.

```php
// FAUX - ne détecte jamais une entité vide
$existing = Agency::where('this.code', '=', $code)->getInstance();
if ($existing) { /* toujours vrai */ }

// CORRECT
$existing = Agency::where('this.code', '=', $code)->firstOrNull();
if ($existing && $existing->getId()) { /* vraiment trouvé */ }
```
:::

`get()`/`getInstance()`/`first()` acceptent un premier argument `$column`
(`"*"` par défaut) pour restreindre les colonnes SQL projetées — l'objet
retourné reste une entité complète ; les colonnes non sélectionnées restent
simplement à leur valeur PHP par défaut.

`QueryBuilder::$debug = true` transforme `get()`/`getInstance()`/`first()`
(et d'autres méthodes terminales) en un simple retour du SQL/des paramètres,
sans exécuter la requête — voir le chapitre 8.
