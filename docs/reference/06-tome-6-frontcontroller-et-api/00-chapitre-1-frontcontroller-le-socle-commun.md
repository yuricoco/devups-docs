---
title: "Chapitre 1 — FrontController, le socle commun"
sidebar_position: 0
---

`dclass/devups/Controller/FrontController.php` est la classe mère de tous les
`<Entity>FrontController`. Elle fournit le CRUD générique que les deux
styles d'API (chapitres 2 et 3) réutilisent — ce n'est pas un style en soi,
c'est la mécanique partagée par les deux.

## 1.1 Méthodes principales

| Méthode | Rôle |
|---|---|
| `createCore($persist = true, $itemQb = false)` | Création générique à partir du payload JSON reçu |
| `updateCore($id)` | Mise à jour générique d'une ligne existante |
| `deleteCore($id)` | Suppression générique |
| `detailCore($id)` | Lecture d'une ligne |
| `uploadCore($id)` | Upload de fichier(s) lié(s) à une ligne (`multipart/form-data`) |
| `ll()` | Point d'entrée du lazyloading : appelle `authorization()` puis `<Entity>::lazyloading()` |
| `dcollection()` | Récupération groupée de plusieurs entités en un seul appel (lazyloading/détail batché) |
| `authorization($classname, $method)` | Vérifie le jeton / les restrictions avant d'exécuter une action |
| `frontServe($classname, Router $route)` (statique) | Résout `ucfirst($classname) . "FrontController"` et dispatche via `Request::FrontController()` |

## 1.2 `assertOwnership()` — contrôle de propriété

Méthode privée invoquée par `updateCore`/`deleteCore`/`uploadCore` : elle
vérifie que la ligne `$id` appartient bien à l'utilisateur authentifié, via
une liste blanche statique `self::$ownerColumn` (association `nom d'entité`
→ `colonne propriétaire`, par exemple `'item' => 'user_id'`).

:::warning Piège
**Seules les entités listées dans `$ownerColumn` sont protégées.** Une
entité absente de cette liste n'a **aucun** contrôle de propriété sur ce
chemin — `updateCore`/`deleteCore` exécutent l'action sur n'importe quelle
ligne dont l'appelant connaît l'`id`, dès lors qu'il passe le contrôle
d'authentification générique. Ajouter une entité qui touche à de l'argent ou
à des données sensibles à `$ownerColumn` n'est donc pas une option : c'est un
prérequis de sécurité si le chemin générique reste ouvert pour elle (voir le
chapitre 2, dernière section, sur la fermeture préférable du chemin
générique pour ce type d'entités).
:::

:::note À retenir
`assertOwnership()` est **contournée quand `Router::$admin_route` est
vrai** : le back-office n'est pas scopé « mes propres lignes », donc la
vérification de propriété y est volontairement sautée.
:::
