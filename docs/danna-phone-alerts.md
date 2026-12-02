# Alertes téléphone DannaPatiss (ntfy)

Service autonome pour notifier le téléphone de Quentin quand quelqu’un **visite** le site ou **passe commande** sur [dannapatiss.fr](https://dannapatiss.fr).

> **Statut (2 déc. 2026, Europe/Paris) :** code sur GitHub [`quentinrqn/danna-phone-alerts`](https://github.com/quentinrqn/danna-phone-alerts). Correctifs security-review : `NTFY_TOPIC` et `NOTIFY_SECRET` **uniquement** via secrets/env (plus de topic en clair dans le code). Publication Cursor à reconfirmer (**public**).

## BASE_URL (live)

```text
BASE_URL=https://danna-phone-alerts.cursor.app
```

*(Proposé ; confirmer après publish. Si le slug est pris, Cursor ajoute un suffixe.)*

## Secrets Cursor (obligatoires)

Renseigner dans le formulaire Secrets / Apps dashboard :

| Secret | Rôle |
|--------|------|
| `NTFY_TOPIC` | Topic ntfy (valeur dans le guide projet hors dépôt) |
| `NTFY_SERVER` | `https://ntfy.sh` |
| `NOTIFY_SECRET` | Secret partagé pour les POST (même valeur que `DANNA_NOTIFY_SECRET` côté Vercel) |

Sans ces secrets, l’app refuse les POST et n’envoie pas de ntfy.

## Topic ntfy

Abonnez-vous dans l’app **ntfy** au topic défini par le secret `NTFY_TOPIC`. La valeur n’est **pas** stockée dans ce dépôt (voir guide projet Context / store).

## Endpoints

| Méthode | Chemin | Usage |
|---------|--------|--------|
| `POST` | `{BASE_URL}/api/visit` | Ping visite (regroupées ~45 s) — header auth requis |
| `POST` | `{BASE_URL}/api/order` | Alerte commande — header auth requis |
| `GET` | `{BASE_URL}/api/health` | Santé du service |

CORS autorisé pour :

- `https://dannapatiss.fr`
- `https://www.dannapatiss.fr`
- `https://danna-patiss-even.vercel.app`

## Brancher depuis Vercel (site DannaPatiss)

### 1. Variables d’environnement Vercel

```text
DANNA_NOTIFY_URL=https://danna-phone-alerts.cursor.app
DANNA_NOTIFY_SECRET=<même valeur que NOTIFY_SECRET côté app alertes>
```

Puis redéployez.

### 2. Ping visite

Préférez un `Route Handler` Next côté serveur :

```js
await fetch(`${process.env.DANNA_NOTIFY_URL}/api/visit`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.DANNA_NOTIFY_SECRET}`,
  },
  body: JSON.stringify({
    path: pathname,
    referrer: referrer || undefined,
  }),
});
```

### 3. Alerte commande

```js
await fetch(`${process.env.DANNA_NOTIFY_URL}/api/order`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.DANNA_NOTIFY_SECRET}`,
  },
  body: JSON.stringify({
    orderId: order.id,
    customerName: order.customerName,
    customerEmail: order.email,
    total: order.total,
    currency: "€",
    items: order.lines.map((l) => ({
      name: l.name,
      qty: l.qty,
      price: l.price,
    })),
  }),
});
```

## Comment tester

1. Secrets `NTFY_TOPIC` + `NOTIFY_SECRET` configurés.
2. `curl -X POST "$BASE_URL/api/order" -H "Authorization: Bearer $NOTIFY_SECRET" -H 'Content-Type: application/json' -d '{"orderId":"demo-1","total":42}'`
3. `GET $BASE_URL/api/health`

## Repo

- GitHub : https://github.com/quentinrqn/danna-phone-alerts
