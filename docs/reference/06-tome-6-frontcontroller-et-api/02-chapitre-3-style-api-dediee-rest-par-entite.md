---
title: "Chapitre 3 — Style API dédiée (REST par entité)"
sidebar_position: 2
---

Un `<Entity>FrontController` annoté `@Api(name='/entite')`, généralement
généré par la CLI du framework (`core:g:frontcontroller`), avec une méthode
par action HTTP :

| Méthode (convention CLI) | Annotation | Route |
|---|---|---|
| `index()` | `@GET` | `GET /entite` |
| `create()` | `@POST` | `POST /entite` |
| `detail($id)` | `@GET(path='/:id')` | `GET /entite/:id` |
| `update($id)` | `@PUT(path='/:id')` | `PUT /entite/:id` |
| `delete($id)` | `@DELETE(path='/:id')` | `DELETE /entite/:id` |

`index()` s'appuie typiquement sur `Entity::initQb()->lazyloading(...)`
(chapitre 5).

## Strict sur le verbe HTTP

Appeler une route avec le mauvais verbe renvoie **405** (*"Request method X
not allowed for this route"*) — ce n'est pas une 404 silencieuse, c'est un
refus explicite sur l'annotation.

## Filtrage

Même moteur que le style legacy (chapitre 2 et chapitre 5) :
`GET /entite?dfilters=on&field:op=value`.
