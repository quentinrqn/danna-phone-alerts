# DannaPatiss — alertes téléphone

Petit service Next.js qui envoie des notifications **ntfy** (téléphone) quand le site [dannapatiss.fr](https://dannapatiss.fr) reçoit une visite ou une commande.

## Endpoints

| Méthode | Chemin | Rôle |
|--------|--------|------|
| `POST` | `/api/visit` | Ping visite (batch ~45 s) |
| `POST` | `/api/order` | Alerte commande (+ e-mail optionnel) |
| `GET` | `/api/health` | Statut |

## Variables d’environnement

| Nom | Requis | Description |
|-----|--------|-------------|
| `NTFY_TOPIC` | recommandé | Topic ntfy (défaut documenté) |
| `NTFY_SERVER` | non | Défaut `https://ntfy.sh` |
| `NOTIFY_SECRET` | non | Si défini, exige Bearer / `X-Notify-Secret` |
| `ORDER_NOTIFY_EMAIL` | non | Destinataire e-mail commande |
| `RESEND_API_KEY` | non | Clé Resend (sinon ntfy seul) |

## Dev local

```bash
npm install
npm run dev
```

## Topic ntfy

`dannapatiss-alerts-42bb6c17cdba8190`

S’abonner dans l’app ntfy ou sur https://ntfy.sh/app .
