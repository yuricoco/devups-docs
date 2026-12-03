---
title: "Chapitre 5 — Lazyloading / Datatable"
sidebar_position: 4
---

`dclass/devups/Datatable/Lazyloading.php` (`Datatable extends Lazyloading`)
est le moteur de liste paginée/filtrée utilisé par `ll()` (chapitre 1), par
`index()` des FrontController dédiés (chapitre 3), et par les écrans de
liste du back-office.

## 5.1 Entrée et sortie

`lazyloading($entity, $qbcustom, $order, $id_lang, $qbinstance)` construit
(ou réutilise) un `QueryBuilder`, applique les filtres dynamiques si
`dfilters=on` (`filter()`), calcule un total (`nb_element`), puis pagine.
L'objet retourné implémente `JsonSerializable` : un contrôleur peut le
`return` directement, le routeur le sérialise lui-même.

Réponse :

```json
{
  "success": true,
  "classname": "entity",
  "listEntity": [ ... ],
  "nb_element": 142,
  "per_page": 30,
  "pagination": 5,
  "current_page": 1,
  "next": 2,
  "previous": 0,
  "remain": 1,
  "aggregations": {},
  "paginationcustom": { }
}
```

`next` est déjà incrémenté pour la requête suivante (`$this->next += 1` en
fin de méthode) : un client boucle simplement avec
`?next=<next>&per_page=<per_page>` tant que `remain` est non nul, sans
recalcul de page manuel.

## 5.2 Opérateurs de filtre (`field:op=value`)

Appliqués uniquement si `dfilters=on`. Opérateurs réellement reconnus par le
switch de filtre :

| Opérateur | SQL équivalent |
|---|---|
| `eq` | `=` |
| `neq` | `!=` |
| `oreq` | `OR =` |
| `gt` | `>` |
| `lt` | `<` |
| `get` | `>=` |
| `let` | `<=` |
| `lk` | `LIKE %valeur%` |
| `lkr` | `LIKE valeur%` |
| `lkl` | `LIKE %valeur` |
| `in` | `IN (...)` (valeur séparée par virgules) |
| `notin` | `NOT IN (...)` |
| `empty` | `= ''` (ou `!= ''` si la valeur passée est falsy) |
| `isNull` / `notNull` | `IS NULL` / `IS NOT NULL` |
| `btw` | `BETWEEN a AND b` (`field:btw=A_B`, séparateur `_`) |
| `rein` | injecte `"<value> IN ( <field> )"` tel quel — rare, à ne pas confondre avec `in` |

:::warning Piège
**Il n'existe pas d'opérateur `gte`/`lte`** — ce sont `get`/`let`. Un
opérateur non reconnu (y compris `gte`/`lte` par erreur de frappe) tombe
dans le cas par défaut du switch, qui fait un `LIKE` — la requête part sans
erreur ni avertissement, avec un résultat simplement faux. Vérifier
l'orthographe exacte de l'opérateur est donc plus fiable que de se fier à
l'absence d'erreur.
:::

Un filtre sur une colonne de relation nécessite le point (`relation.field:op=
valeur`) pour déclencher la jointure ; sans point, le filtre porte sur une
colonne de l'entité elle-même.

## 5.3 Tri

`dsort`/`dsortjoin` (émetteurs historiques : composants de liste génériques
du back-office) et, en repli seulement, `order`/`orderjoin` — jamais
l'inverse.

:::note À retenir
Les deux couples cohabitent, ils ne se remplacent pas : un `order=` explicite
ne fonctionne que si aucun `dsort`/`dsortjoin` n'est présent.
:::

## 5.4 `with()` ne couvre que le sens porteur de la clé étrangère

Le chargement déclaratif de relation (`$qb->with('relation', ['field',
...])`, détaillé dans le tome ORM/QueryBuilder) ne sait construire qu'un
seul type de jointure : `LEFT JOIN <relation> <alias> ON <alias>.id =
<entite_courante>.<relation>_id` — c'est-à-dire qu'il suppose que la clé
étrangère vit sur l'entité **courante**. Il n'a **aucun** support intégré
pour le sens inverse (une relation dont la clé étrangère vit sur l'**autre**
table). Pour ce cas inverse, le framework fournit séparément
`Model::__hasone($relation, $id_lang = null, $get = true)`, qui fait
l'équivalent de `<Relation>::where("this.<entite_courante>_id",
$this->getId())` — à utiliser explicitement quand la relation voulue est
inverse, pas `with()`.

## 5.5 Colonne à points (`'value' => 'relation.field'`) dans une Datatable

Résolue en lisant `$entity->{relation}->hydrate()` puis `get{Field}()` sur le
résultat. Deux prérequis silencieux :

:::warning Piège
- La relation doit être **déclarée** comme propriété sur l'entité — sinon un
  accès déclenche une erreur fatale, non interceptable par un `try/catch`.
- La relation doit déjà avoir son `->id` peuplé par une jointure préalable
  (`hydrate()` ne fait rien si `$this->id` est falsy).
:::

## 5.6 Colonne traduite (`'l.field'`) dans un `with()`

Un item `with()` dont la colonne commence par `l.` (par exemple
`with('relation', ['l.name'])`) **ne construit aucune jointure**. Le
`QueryBuilder` détecte ce préfixe et enregistre simplement la demande ; elle
est consommée bien plus tard, pendant l'hydratation de chaque ligne, par un
appel séparé à la table des traductions (sur un alias distinct de celui
utilisé ailleurs pour les jointures de langue).

:::note À retenir
Ce second appel renvoie soit un objet fusionné par langue (`{fr: ..., en:
...}`) quand aucune langue précise n'est demandée, soit **rien du tout** (le
champ reste simplement absent) quand un `$id_lang` précis est fixé par
ailleurs sur la requête. Une absence de ce champ dans la réponse n'est donc
pas nécessairement un bug de données — vérifier d'abord si un `id_lang` est
fixé sur ce point d'entrée avant de chercher plus loin.
:::
