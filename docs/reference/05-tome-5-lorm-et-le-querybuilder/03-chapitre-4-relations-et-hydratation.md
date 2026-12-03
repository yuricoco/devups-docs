---
title: "Chapitre 4 — Relations et hydratation"
sidebar_position: 3
---

Chaque `#[ORM\ManyToOne(targetEntity: "\X")]` de l'entité de base est **auto
`LEFT JOIN`ée** dès qu'un `QueryBuilder` est construit avec `$defaultjoin =
true` (le défaut). Alias de jointure = nom de la table cible en minuscule
(`LEFT JOIN \`service\` ON \`service\`.id = agency_service.service_id`).

:::warning Piège
Ce `LEFT JOIN` **ne charge que l'id** de l'entité liée. Accéder à
`$row->service->label` sans rien de plus renvoie une chaîne vide — pas une
erreur, pas de ralentissement perceptible, silencieux.

```php
// SANS with() : $row->service existe (objet non-null), mais TOUTES ses
// colonnes hors id sont vides.
$rows = Agency_service::where('this.agency_id', '=', $id)->get();
echo $rows[0]->service->label; // "" - pas d'erreur, juste vide

// AVEC with('service', [...colonnes...]) : hydrate reellement les colonnes demandées
$rows = Agency_service::where('this.agency_id', '=', $id)
    ->with('service', ['code', 'label', 'icon'])
    ->get();
echo $rows[0]->service->label; // "Versement"
```
:::

Signature : `with(string $entityName, array $columns = [])`. `$entityName`
est le nom de la relation **tel que déclaré sur l'entité** (`public
$service;` → `'service'`), pas le nom de la classe cible si les deux
diffèrent.

`without(...$entity)` fait l'inverse : exclut des relations du `JOIN` par
défaut — utile pour une requête qui n'a besoin d'aucune des relations
auto-jointes, sans désactiver tout le mécanisme via `initQb(false)`.

## Le sens inverse de la relation

`with()` ne sait construire qu'un seul type de jointure : `LEFT JOIN
<relation> <alias> ON <alias>.id = <entité_courante>.<relation>_id` — il
suppose que la clé étrangère vit sur l'entité **courante**. Il n'a **aucun**
support intégré pour le sens inverse (une relation dont la clé étrangère vit
sur l'**autre** table). Pour ce cas, le framework fournit séparément :

```php
Model::__hasone($relation, $id_lang = null, $get = true)
```

qui fait l'équivalent de `<Relation>::where("this.<entité_courante>_id",
$this->getId())` — à utiliser explicitement quand la relation voulue est
inverse, jamais `with()`.
