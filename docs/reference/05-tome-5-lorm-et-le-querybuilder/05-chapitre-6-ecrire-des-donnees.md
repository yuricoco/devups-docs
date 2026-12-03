---
title: "Chapitre 6 — Écrire des données"
sidebar_position: 5
---

```php
$id = Entity::create(['col1' => 'val', 'col2' => 42]);   // INSERT, retourne l'id
$ids = Entity::create(['a' => 1], ['a' => 2]);             // plusieurs lignes, retourne un tableau d'ids

$entity = Entity::find($id);
$entity->col1 = 'nouvelle valeur';   // magic __set (ModelTrait), même sur une propriété `protected`
$entity->__update();                  // UPDATE de TOUTES les colonnes actuellement sur l'objet
$entity->__update(['col1' => 'x']);   // UPDATE cible, seulement les colonnes passées

$entity->__insert();                  // forme bas niveau de create() sur une instance déjà remplie
$entity->__delete();                  // DELETE (ou soft-delete si l'entité l'utilise)
```

:::warning Piège
`Entity::create([...])` attend le **nom de colonne physique** pour une
relation (`'customer_id' => 3`), jamais le nom de propriété (`'customer' =>
3` échoue silencieusement avec `Unknown column 'customer'`, message qui ne
nomme pas la vraie cause).
:::

Pas de méthode fluide `setXxx()` générée — l'affectation directe
(`$entity->col = valeur`) est le mécanisme, via le `__set` magique de
`ModelTrait`.
