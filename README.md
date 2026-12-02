# DannaPatiss — alertes téléphone

Petit service Next.js qui envoie des notifications **ntfy** (téléphone) quand le site [dannapatiss.fr](https://dannapatiss.fr) reçoit une visite ou une commande.

## Endpoints

| Méthode | Chemin | Rôle |
|--------|--------|------|
| `POST` | `/api/visit` | Ping visite (batch ~45 s) — exige `NOTIFY_SECRET` |
| `POST` | `/api/order` | Alerte commande (+ e-mail optionnel) — exige `NOTIFY_SECRET` |
| `GET` | `/api/health` | Statut |

## Variables d’environnement

| Nom | Requis | Description |
|-----|--------|-------------|
| `NTFY_TOPIC` | oui | Topic ntfy (uniquement via env / secrets) |
| `NOTIFY_SECRET` | oui | Bearer / `X-Notify-Secret` pour les POST |
| `NTFY_SERVER` | non | Défaut `https://ntfy.sh` |
| `ORDER_NOTIFY_EMAIL` | non | Destinataire e-mail commande |
| `RESEND_API_KEY` | non | Clé Resend (sinon ntfy seul) |

## Dev local

```bash
cp .env.example .env.local
# renseigner NTFY_TOPIC et NOTIFY_SECRET
npm install
npm run dev
```

## Topic ntfy

Abonnez-vous dans l’app ntfy au topic défini dans le secret `NTFY_TOPIC` (voir le guide projet, hors dépôt public).
