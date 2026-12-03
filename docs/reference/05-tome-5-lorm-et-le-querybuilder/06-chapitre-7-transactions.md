---
title: "Chapitre 7 — Transactions"
sidebar_position: 6
---

Sur `Model` (héritée par toute entité) :

```php
Model::beginTransaction();   // niveau 0 : vraie transaction PDO. niveau >0 : SAVEPOINT
try {
    $ticket->__insert();
    $printJob->__insert();
    Model::commit();          // niveau 0 : COMMIT reel. niveau >0 : rien (le SAVEPOINT survit)
} catch (\Throwable $e) {
    Model::rollBack();        // niveau 0 : ROLLBACK reel. niveau >0 : ROLLBACK TO SAVEPOINT (annule CE niveau seul)
    throw $e;
}
```

## La forme recommandée

Celle qui protège contre un `rollBack()` oublié sur un retour anticipé :

```php
Model::transaction(function () use ($ticket, $printJob) {
    $ticket->__insert();
    $printJob->__insert();
    return $ticket->getId();   // un retour anticipé ici commit quand même - PHP rend juste
                                 // la main a ce bloc, qui enchaîne sur commit() normalement.
});
```

## Imbrication transparente

Deux méthodes qui appellent chacune `Model::transaction()` (ou
`beginTransaction()`/`commit()`/`rollBack()` à la main) peuvent s'appeler
l'une l'autre sans jamais lever l'erreur PDO *"There is already an active
transaction"* — seul le niveau 0 touche réellement la connexion, les niveaux
internes posent/libèrent un `SAVEPOINT`.

:::warning Piège
Conséquence du principe « une seule connexion pour tout le projet »
(chapitre 1) : une transaction laissée ouverte (jamais commit/rollback)
empoisonne **tout** ce qui suit dans la même requête HTTP / le même
processus. Toujours passer par `try/catch` (ou, mieux, `Model::transaction()`),
jamais un `beginTransaction()` isolé sans son `commit()`/`rollBack()`
garanti.
:::
