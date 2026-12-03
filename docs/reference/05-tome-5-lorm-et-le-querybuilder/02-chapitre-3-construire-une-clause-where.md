---
title: "Chapitre 3 — Construire une clause WHERE"
sidebar_position: 2
---

Toutes ces méthodes vivent sur `QueryBuilder` et retournent `$this` —
chaînables à volonté.

## 3.1 Comparaisons simples

```php
->where('this.status', '=', 'active')            // avec opérateur explicite
->where('this.id', $id)                           // 2 arguments = égalité implicite
->where(['status' => 'active', 'type' => 'X'])    // tableau = plusieurs égalités en AND
->andwhere($col, $op, $val)                        // alias explicite de where() en AND
->orWhere($col, $op, $val)                         // même chose, lié en OR
->whereId($id)                                     // where('this.id', '=', $id), ou whereIn si $id est un tableau numérique
```

`$column` accepte aussi directement un objet entité :
`->where($someAgencyInstance)` génère `agency.id = :agency_id` (ou
`IS NULL` si l'entité n'a pas d'id) — pratique pour filtrer par relation sans
écrire `->where('this.agency_id', '=', $agency->getId())`.

:::warning Piège
Opérateurs reconnus par `where()` : `= < > <= >= <> != <=> like 'like binary'
'not like' between ilike is & | ^ << >> rlike regexp 'not regexp' ~ ~* !~
!~* 'similar to' 'not similar to' 'not ilike' ~~* !~~*`. Un opérateur
**absent** de cette liste tombe dans une branche qui **ignore silencieusement
`$value`** et lie l'opérateur lui-même comme valeur — ce n'est pas un
comportement à reproduire. Rester sur la liste ci-dessus, ou utiliser une
méthode dédiée (`whereLike`, `whereIn`, `whereGroup`…) pour tout le reste.
:::

## 3.2 Recherche « contient » (LIKE)

```php
->whereLike('label', $q)              // LIKE '%$q%', lié en AND
->whereLike('label', $q, 'l')         // LIKE '$q%'   (préfixe)
->whereLike('label', $q, 'r')         // LIKE '%$q'   (suffixe)
->orWhereLike('city', $q)             // même chose, lié en OR
```

Ces méthodes sont paramétrées (valeur liée, pas interpolée dans le SQL) —
voir le chapitre 9 pour l'historique et les méthodes qui ne le sont pas.
`like($v)` / `_like($v)` / `like_($v)` existent aussi (forme chaînée après un
`->where('col')` sans opérateur) ; préférer `whereLike()`, plus lisible.

## 3.3 Groupe de conditions en OR

Le filtrage dynamique de l'API (`?dfilters=on`, voir le tome FrontController
& API) ne combine qu'en ET — pour une recherche multi-champs en OR,
`whereGroup()` pose une closure qui construit ses propres conditions sur le
même builder, puis les regroupe entre parenthèses :

```php
Agency::where('this.status', '=', 'active')
    ->whereGroup(function ($qb) use ($q) {
        $qb->whereLike('label', $q)
           ->orWhereLike('city', $q)
           ->orWhereLike('address', $q);
    })
    ->orderBy('this.label')
    ->get();
// génère : WHERE ... AND status = :x AND (label LIKE :a OR city LIKE :b OR address LIKE :c)
```

Deuxième argument optionnel `$outerLink` (`'AND'` par défaut) pour rattacher
le groupe entier en OR au reste si besoin.

:::note À retenir
Ne pas confondre avec `whereRaw($constraint, $link)` / `where_str($constraint,
$link)` (strictement identiques entre elles) qui prennent une **chaîne SQL
brute, jamais paramétrée** — dernier recours seulement, jamais avec une
valeur venant d'un utilisateur.
:::

## 3.4 Listes de valeurs

```php
->whereIn('this.id', [1, 2, 3])              // this.id IN (1,2,3)
->whereIn('this.status', ['a','b'], 'NOT')   // this.status NOT IN ('a','b')
->whereInReverse($value, ['col1','col2'])    // $value IN (col1, col2) - sens inverse, rare
```

:::warning Piège
`whereIn()` n'échappe pas les chaînes qu'elle quote (elle fait juste
`"'$value'"`) — un tableau de valeurs issues d'un utilisateur y est donc
injectable, comme l'était `whereLike()` avant correction (chapitre 9). Passer
par `whereGroup()` + `where('col', '=', $v)` répété si la valeur n'est pas de
confiance, ou valider/caster chaque valeur avant (entier, liste blanche).
:::

```php
->whereNull('col') / ->whereNotNull('col')
->whereBetween('col', [$min, $max])   // même réserve que whereIn() ci-dessus
```

## 3.5 Tri, regroupement, limite

```php
->orderBy('this.label')                 // ASC implicite
->orderBy('this.label', 'DESC')
->orderBy('col1')->orderBy('col2')      // cumulables, virgule ajoutée automatiquement
->rand()                                 // ORDER BY RAND()
->groupBy('this.agency_id')
->limit(10)                              // LIMIT 10
->limit(0, 10)                           // LIMIT 0, 10 (offset, taille)
->limit(-5)                              // les 5 DERNIERS (calcule le compte total en interne)
```

`orderBy('service.position')` (colonne d'une relation jointe, pas de l'entité
de base) fonctionne directement **si** la relation est `LEFT JOIN`ée par
défaut — voir le chapitre 4.
