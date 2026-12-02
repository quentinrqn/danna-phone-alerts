# Alertes téléphone DannaPatiss (ntfy)

Service autonome pour notifier le téléphone de Quentin quand quelqu’un **visite** le site ou **passe commande** sur [dannapatiss.fr](https://dannapatiss.fr).

> **Statut (2 déc. 2026, Europe/Paris) :** code sur GitHub [`quentinrqn/danna-phone-alerts`](https://github.com/quentinrqn/danna-phone-alerts) (`main`). Smoke local OK (health + commande + batch visites → ntfy).  
> **Publication Cursor proposée** (slug `danna-phone-alerts`) — **à confirmer** dans le dialogue Publish de [cet agent](https://cursor.com/agents/bc-af1dc370-f918-5562-98cc-ed1ae0359745) : choisir **public** (requis pour que Vercel / dannapatiss.fr puisse POSTer) et accepter les conditions.  
> Secrets `NTFY_TOPIC` / `NTFY_SERVER` déclarés ; valeurs à ajouter dans le formulaire Secrets Cursor (le code a déjà un défaut pour le topic).

## BASE_URL (live)

```text
BASE_URL=https://danna-phone-alerts.cursor.app
```

*(URL proposée après confirmation publish. Si le slug est pris, Cursor ajoute un suffixe — mettre à jour cette valeur et `DANNA_NOTIFY_URL`.)*

## Topic ntfy à s’abonner

| | |
|--|--|
| **Serveur** | `https://ntfy.sh` |
| **Topic** | `dannapatiss-alerts-42bb6c17cdba8190` |
| **URL directe** | https://ntfy.sh/dannapatiss-alerts-42bb6c17cdba8190 |

### Sur le téléphone

1. Installer l’app **ntfy** (iOS / Android) ou ouvrir [ntfy.sh/app](https://ntfy.sh/app).
2. **Subscribe to a topic** → coller exactement :  
   `dannapatiss-alerts-42bb6c17cdba8190`
3. Garder les notifications système activées pour ntfy.
4. (Optionnel) Tester en ouvrant l’URL du topic dans le navigateur et en publiant un message.

> Ne partagez pas ce topic publiquement : c’est la seule “clé” (obscure). Vous pouvez le changer via le secret `NTFY_TOPIC` sur l’app Cursor.

## Endpoints (après publish)

| Méthode | Chemin | Usage |
|---------|--------|--------|
| `POST` | `{BASE_URL}/api/visit` | Ping visite (regroupées ~45 s) |
| `POST` | `{BASE_URL}/api/order` | Alerte commande (priorité haute) |
| `GET` | `{BASE_URL}/api/health` | Santé du service |

CORS autorisé pour :

- `https://dannapatiss.fr`
- `https://www.dannapatiss.fr`
- `https://danna-patiss-even.vercel.app`

## Brancher depuis Vercel (site DannaPatiss)

Le dépôt DannaPatiss n’est **pas** accessible depuis Cursor : à faire à la main sur Vercel / dans le code du site.

### 1. Variable d’environnement Vercel

Sur le projet Vercel du site, ajoutez :

```text
DANNA_NOTIFY_URL=https://danna-phone-alerts.cursor.app
```

(Remplacez par l’URL réelle si le slug publié diffère.) Puis **redéployez**.

Optionnel si vous activez `NOTIFY_SECRET` côté service :

```text
DANNA_NOTIFY_SECRET=choisissez-un-secret-long
```

### 2. Ping visite (client ou middleware)

Exemple côté navigateur (layout / analytics léger) :

```js
fetch(`${process.env.NEXT_PUBLIC_DANNA_NOTIFY_URL}/api/visit`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    path: window.location.pathname,
    referrer: document.referrer || undefined,
  }),
  keepalive: true,
}).catch(() => {});
```

Préférez un `Route Handler` Next côté serveur si vous utilisez un secret (évite d’exposer l’URL/secret dans le bundle).

### 3. Alerte commande (checkout réussi)

Depuis le handler de confirmation de commande (serveur recommandé) :

```js
await fetch(`${process.env.DANNA_NOTIFY_URL}/api/order`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    // si NOTIFY_SECRET est défini côté service :
    // Authorization: `Bearer ${process.env.DANNA_NOTIFY_SECRET}`,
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

## Secrets côté app d’alertes (Cursor)

Déclarés via `bind-app-secrets` ; renseigner les valeurs dans Cursor → Secrets :

| Secret | Rôle | Valeur attendue |
|--------|------|-----------------|
| `NTFY_TOPIC` | Topic | `dannapatiss-alerts-42bb6c17cdba8190` |
| `NTFY_SERVER` | Serveur ntfy | `https://ntfy.sh` |
| `NOTIFY_SECRET` | Optionnel, protège les POST | — |
| `ORDER_NOTIFY_EMAIL` | Optionnel, e-mail commande | — |
| `RESEND_API_KEY` | Optionnel, envoi via Resend | — |

Sans Resend / e-mail : **ntfy seul**. Le topic a un défaut dans le code si le secret n’est pas encore renseigné.

## Comment tester

1. S’abonner au topic dans ntfy.
2. `curl -X POST "$BASE_URL/api/visit" -H 'Content-Type: application/json' -d '{"path":"/test"}'`  
   → notification « visites » sous ~45 s (ou plus tôt si beaucoup de pings).
3. `curl -X POST "$BASE_URL/api/order" -H 'Content-Type: application/json' -d '{"orderId":"demo-1","customerName":"Test","total":42}'`  
   → notification immédiate priorité haute.
4. Vérifier `GET $BASE_URL/api/health`.

## Repo

- GitHub : https://github.com/quentinrqn/danna-phone-alerts (`main`)
- Archive source : `/cursor/stores/bc-90fe1525-d725-4d7c-9c40-3570d343cf45/artifacts/danna-phone-alerts-src.tgz`
