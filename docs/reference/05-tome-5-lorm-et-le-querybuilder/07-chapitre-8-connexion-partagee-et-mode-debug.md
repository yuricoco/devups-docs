---
title: "Chapitre 8 — La connexion partagée et le mode debug"
sidebar_position: 7
---

## 8.1 La connexion partagée

```php
$pdo = Model::pdo();   // ou DBAL::pdo() - Model::pdo() délègue à DBAL::pdo()
```

Retourne le **même objet PDO** que celui utilisé par `Entity::find()`,
`->__insert()`, `->__update()`, tout le query builder. À utiliser pour toute
requête SQL qui ne passe pas (encore, ou par choix délibéré) par le query
builder — jamais `new PDO(...)`, qui ouvrirait une connexion MySQL séparée,
invisible à toute transaction ouverte via `Model::beginTransaction()`
(chapitre 7).

## 8.2 Mode debug

```php
QueryBuilder::$debug = true;

$result = Agency::where('this.status', '=', 'active')->get();
// $result n'est PAS le résultat de la requête : c'est
// ['query' => "... valeurs inline (lisible) ...",
//  'sql'   => "... avec les :placeholders ...",
//  'parameters' => ['this_status' => 'active', ...]]

QueryBuilder::$debug = false;   // ne pas oublier de le remettre a false
```

Utile pour vérifier une requête complexe (jointures, `whereGroup()`) avant de
l'exécuter réellement, ou pour confirmer qu'une valeur est bien **liée** et
non interpolée.

:::warning Piège
`$debug` est une propriété **statique** de `QueryBuilder` — elle affecte
**tout** `QueryBuilder` construit tant qu'elle reste à `true`, pas seulement
l'instance courante. La remettre à `false` immédiatement après usage dans un
script ponctuel, jamais la laisser traîner.
:::
