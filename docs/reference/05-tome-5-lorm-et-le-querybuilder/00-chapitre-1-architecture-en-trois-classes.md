---
title: "Chapitre 1 — Architecture en trois classes"
sidebar_position: 0
---

La couche d'accès aux données du socle Devups — surnommée **Tchutte**, du
surnom de son auteur, pas d'un produit externe — repose sur trois classes qui
s'empilent :

```
Model           (dclass/devups/model/Model.php)
 └─ use ModelTrait
     → les points d'entrée STATIQUES : Entity::find(), ::where(), ::create()…
     → chaque point d'entrée fabrique un `new QueryBuilder($entity)` et lui délègue

QueryBuilder    (dclass/devups/Tchutte/QueryBuilder.php)   extends DBAL
     → construit le SQL (SELECT / INSERT / UPDATE / WHERE / JOIN / ORDER BY…)
     → API fluide : chaque méthode retourne `$this`, pour chaîner à volonté

DBAL            (dclass/devups/Tchutte/DBAL.php)   extends Database
     → exécute le SQL construit par QueryBuilder, hydrate les entités
     → expose la connexion PDO partagée du socle (`DBAL::pdo()`)
```

## 1.1 Le rôle réel de Doctrine

`Doctrine\ORM\EntityManager` (`DBAL::getEntityManager()`) est une **quatrième
brique, séparée**, qui ne sert que pour :

- lire les métadonnées d'attribut PHP 8 (`#[ORM\Column]`, `#[ORM\ManyToOne]`,
  …) — c'est ainsi que le framework sait quelle est la table, les colonnes,
  les associations d'une entité ;
- `schema:update` (migrations de schéma).

:::note À retenir
**Doctrine n'exécute jamais une requête métier dans ce framework.** Toute
lecture, toute écriture, toute agrégation passe par DBAL/QueryBuilder. Le mot
« ORM » dans certains noms de fichiers ne doit pas laisser supposer
l'inverse — c'est la raison d'être de ce tome séparé.
:::

## 1.2 Une seule connexion pour tout le projet

`DBAL::pdo()` (et `Model::pdo()`, qui délègue au même appel) retourne **le
même objet PDO**, quel que soit le point d'entrée : `Entity::find()`,
`->__insert()`, `->__update()`, tout le query builder passent par cette
connexion unique. C'est important pour les transactions (chapitre 7) : toute
requête qui ne passe pas par le query builder doit réutiliser `Model::pdo()`
plutôt qu'ouvrir une connexion séparée (`new PDO(...)`), qui serait invisible
à une transaction déjà ouverte.

`DBAL::getEntityManager()` (Doctrine) reste volontairement une connexion
différente : elle ne sert qu'aux métadonnées et aux migrations, jamais à une
requête métier — ne pas y aller chercher une connexion à partager.
