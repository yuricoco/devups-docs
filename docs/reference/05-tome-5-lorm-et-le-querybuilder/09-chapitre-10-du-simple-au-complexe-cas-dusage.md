---
title: "Chapitre 10 — Du simple au complexe : cas d'usage"
sidebar_position: 9
---

Des exemples prêts à copier, du plus simple au plus composé — chacun combine
les chapitres précédents.

## Lecture par id, avec gestion explicite du « non trouvé »

```php
$agency = Agency::findOrNull($id);
if (!$agency) {
    return ['success' => false, 'detail' => 'agence introuvable'];
}
```

## Liste filtrée, triée

```php
$activeAgencies = Agency::where('this.status', '=', 'active')
    ->orderBy('this.label')
    ->get();
```

## Compter / agréger

```php
$total = Ticket::where('this.agency_id', '=', $agencyId)
    ->where('this.status', '=', 'waiting')
    ->count();
```

## Vérifier l'existence avant une écriture (contrainte unique)

```php
// Toujours vérifier AVANT d'écrire, pas après : une violation de contrainte
// au moment de l'écriture n'est pas rattrapable proprement par un contrôleur.
$existing = Agency::where('this.code', '=', $code)->firstOrNull();
if ($existing && $existing->getId()) {
    return ['success' => false, 'detail' => "code déjà utilisé"];
}
```

## Recherche multi-champs en OR

```php
public function directory(string $q = ''): array
{
    $qb = Agency::where('this.status', '=', 'active');

    $q = trim($q);
    if ($q !== '') {
        $qb->whereGroup(function ($sub) use ($q) {
            $sub->whereLike('label', $q)
                ->orWhereLike('city', $q)
                ->orWhereLike('address', $q);
        });
    }

    $agencies = $qb->orderBy('this.label')->get();

    // Mise en forme explicite : garder le contrat de réponse API figé,
    // jamais un jsonSerialize() de l'entité qui exposerait toutes ses
    // colonnes (y compris celles jamais documentées comme publiques).
    return ['success' => true, 'agencies' => array_map(fn($a) => [
        'id' => $a->getId(), 'code' => $a->code, 'label' => $a->label,
        'address' => $a->address, 'city' => $a->city, 'phone' => $a->phone,
    ], $agencies)];
}
```

## Jointure avec chargement anticipé (eager load)

```php
$offeredServices = Agency_service::where('this.agency_id', '=', $id)
    ->where('this.active', '=', 1)
    ->with('service', ['code', 'label', 'icon'])
    ->orderBy('service.position')
    ->get();

foreach ($offeredServices as $row) {
    // $row->service->label EST hydraté ici grâce au with() ci-dessus
    echo $row->service->code . ' : ' . $row->service->label;
}
```

## Écriture transactionnelle multi-tables

```php
Model::transaction(function () use ($agencyId, $serviceId, $payload) {
    $ticketId = Ticket::create([
        'agency_id' => $agencyId,
        'service_id' => $serviceId,
    ]);
    Ticket_event::create(['ticket_id' => $ticketId, 'type' => 'created']);
    (new Print_jobFrontController())->enqueue($ticketId);
    return $ticketId;
});
```

## Prévisualiser une requête complexe avant de l'exécuter

```php
QueryBuilder::$debug = true;
$preview = Agency::where('this.status', '=', 'active')
    ->whereGroup(fn($qb) => $qb->whereLike('label', $q)->orWhereLike('city', $q))
    ->get();
QueryBuilder::$debug = false;

// $preview['sql'] : SQL avec :placeholders
// $preview['parameters'] : valeurs réellement liées
```

## Listing paginé pour l'API générique

```php
public function index()
{
    $qb = Agency::initQb();
    return $qb->lazyloading();
}
// gère automatiquement ?dfilters=on&col:op=val, ?next=&per_page=
// — voir le tome FrontController & API pour les règles d'appel côté client.
```
