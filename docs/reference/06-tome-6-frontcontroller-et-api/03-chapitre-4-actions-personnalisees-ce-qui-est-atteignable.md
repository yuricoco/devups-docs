---
title: "Chapitre 4 — Actions personnalisées : ce qui est réellement atteignable"
sidebar_position: 3
---

Ce chapitre documente le comportement **réellement vérifié** du dispatcher
(`dclass/devups/Http/Request.php::FrontController()`), étape par étape,
parce que c'est un endroit facile à mal résumer : l'affirmation « le routage
ne dépend que du nombre de segments de l'URL, les actions personnalisées ne
sont jamais atteintes directement » est **incomplète**, voir plus bas.

## 4.1 L'ordre de résolution

Le dispatcher essaie, **dans cet ordre**, jusqu'à ce qu'une étape résolve une
méthode :

1. **Correspondance exacte de nom.** Le dernier segment d'URL est converti
   en camelCase (`mon-action` → `monAction`). Si `method_exists($app,
   $function)` est vrai pour ce nom exact, **cette méthode est retenue
   immédiatement** — tout ce qui suit (étapes 2 et 3) est sauté. Une action
   personnalisée à un seul segment (`@GET` sur une méthode `ranking()`,
   atteinte via `GET /entite/ranking`) **est donc bien atteignable
   directement**, à condition que son nom de méthode corresponde exactement
   au segment d'URL converti.
2. **Correspondance par annotation de sous-ressource** (seulement si l'étape
   1 échoue). Le dispatcher parcourt toutes les méthodes publiques annotées
   pour le verbe HTTP de la requête, et teste le `path` de chaque annotation
   (préfixé par le nom de l'`@Api` du contrôleur) contre l'URI complète.
   Ceci couvre les sous-ressources du type `/:id/souschemin` (par exemple
   `@GET(path='/:id/comments')`), qu'une correspondance de nom exact (étape
   1) ne pourrait jamais capter : aucun nom de méthode ne correspond
   littéralement à un segment contenant un paramètre dynamique.
3. **Repli générique par nombre de segments** (seulement si les étapes 1 et
   2 échouent toutes les deux) : 1 segment → méthode par défaut du verbe
   HTTP (`index`/`create`, etc.) ; 2 segments → `detail` pour un `GET`,
   `update`/`delete` par défaut pour `PUT`/`DELETE` ; au-delà, 404.

:::note À retenir
**Donc** : l'affirmation « les actions personnalisées ne sont jamais
atteintes, seul le nombre de segments compte » est vraie **uniquement pour
l'étape 3** — c'est-à-dire pour toute action dont le nom de méthode ne
correspond à aucun segment d'URL réel (ou dont l'URL ne peut matcher aucune
annotation de sous-ressource). Elle est fausse en général : une méthode
personnalisée dont le nom `method_exists`-matche le segment d'URL (étape 1)
ou dont l'annotation matche un sous-chemin (étape 2) **est** atteinte
directement, en contournant le repli générique.
:::

## 4.2 Atteindre la méthode ne suffit pas à l'exécuter

Une fois la méthode résolue (quelle que soit l'étape), le dispatcher exige
ensuite qu'elle porte une annotation correspondant au verbe HTTP réel de la
requête (`$method->hasAnnotation($route->request_method)`) ou une annotation
`@Api` — sinon **405**, même si la méthode a bien été trouvée par son nom.

:::warning Piège
Une méthode personnalisée accessible par son nom mais sans annotation de
verbe est donc « visible » par le dispatcher mais jamais exécutable par
aucun verbe.
:::

## 4.3 L'habilitation se vérifie sur le nom résolu

Le contrôle d'habilitation (`Auth::$restrictions`) est vérifié **après**
cette résolution complète, contre le nom de méthode réellement résolu — pas
contre un nom par défaut précalculé. C'est pertinent pour une carte de
méthodes publiques sans jeton (type `$publicMethods` côté routeur
applicatif) : elle doit lister le nom de méthode **réellement résolu**, pas
le segment d'URL brut, quand les deux diffèrent (verbe par défaut, par
exemple).
