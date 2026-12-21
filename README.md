# Claimly

Application de déclaration et de suivi de sinistres pour une assurance habitation et auto.

Stack : NestJS et MongoDB côté API, Angular côté front, Docker pour l'exécution.

## Lancer l'application

Seul Docker est nécessaire :

```bash
docker compose up -d --build --wait
```

L'application est sur <http://localhost:8080>. Au premier lancement, la base est remplie avec trois utilisateurs, à choisir en haut à droite de l'écran :

| Utilisateur   | Rôle         | Contrats                                           |
| ------------- | ------------ | -------------------------------------------------- |
| Alice Martin  | client       | une habitation en cours, une auto terminée en 2025 |
| Bruno Petit   | client       | une auto en cours                                  |
| Chloé Bernard | gestionnaire | aucun, accède à tous les sinistres                 |

`docker compose down` arrête tout en gardant les données, `docker compose down -v` les supprime aussi.

## Fonctionnalités

**Client**

- consulter ses contrats
- déclarer un sinistre sur un contrat
- suivre ses sinistres et leur statut.

**Gestionnaire**

- consulter tous les sinistres
- faire évoluer leur statut.

## Règles métier

- Un sinistre se déclare sur un contrat qui appartient au client et qui était actif à la date du sinistre.
- La date du sinistre ne peut pas être dans le futur.
- Au-delà de 5 000 € de montant estimé, le sinistre passe automatiquement en `IN_REVIEW` à sa création.
- Chaque changement de statut est historisé (statut, date, auteur).
- Toute transition absente de ce schéma est refusée :

```mermaid
stateDiagram-v2
    [*] --> DECLARED
    DECLARED --> IN_REVIEW
    IN_REVIEW --> ACCEPTED
    IN_REVIEW --> REJECTED
    ACCEPTED --> CLOSED
    REJECTED --> CLOSED
    CLOSED --> [*]
```

## Architecture

```mermaid
flowchart LR
    B[Navigateur] --> N[nginx + Angular]
    N -->|/api| A[API NestJS]
    A --> M[(MongoDB)]
```

| Dossier | Contenu                                                                  |
| ------- | ------------------------------------------------------------------------ |
| `api/`  | API NestJS, un dossier par module métier (`contracts`, `claims`)         |
| `web/`  | Front Angular (standalone components, signals)                           |
| `k8s/`  | Manifests Kubernetes minimaux de l'API, pas encore testés sur un cluster |
| racine  | Docker Compose, lint et formatage partagés                               |

Dans l'API, le controller gère le HTTP, le service la logique et le repository les requêtes MongoDB. Les règles métier sont des fonctions pures, dans `claim.rules.ts`, `claim-transitions.ts` et `contract.rules.ts`.

## API

L'en-tête `x-user-id` identifie l'utilisateur. Le rôle est lu en base.

| Route                      | Accès        | Rôle                                                  |
| -------------------------- | ------------ | ----------------------------------------------------- |
| `GET /contracts`           | client       | ses contrats                                          |
| `POST /claims`             | client       | déclarer un sinistre                                  |
| `GET /claims`              | tous         | liste paginée (`page`, `limit`), filtrable (`status`) |
| `GET /claims/:id`          | tous         | détail d'un sinistre                                  |
| `PATCH /claims/:id/status` | gestionnaire | changer le statut                                     |
| `GET /health/live`         | public       | le processus répond                                   |
| `GET /health/ready`        | public       | la base est joignable                                 |

Un client ne voit que ses propres sinistres.

| Code | Signification                                              |
| ---- | ---------------------------------------------------------- |
| 400  | requête mal formée                                         |
| 401  | utilisateur absent ou inconnu                              |
| 403  | rôle insuffisant                                           |
| 404  | ressource inexistante, ou qui appartient à un autre client |
| 409  | sinistre modifié entre-temps par un autre gestionnaire     |
| 422  | règle métier non respectée                                 |

## Développement

Il faut Node.js 24 (`nvm install` lit la version dans `.nvmrc`) et Docker pour MongoDB.

```bash
# base de données et API, sur http://localhost:3000
docker compose up -d --wait mongo
cd api
npm install
cp .env.example .env
npm run seed        # efface puis recrée les données de démonstration
npm run start:dev
```

```bash
# front, sur http://localhost:4200, dans un autre terminal
cd web
npm install
npm start
```

### Tests et qualité

| Commande               | Dossier | Vérifie                                              |
| ---------------------- | ------- | ---------------------------------------------------- |
| `npm test`             | `api/`  | règles métier et service, sans base                  |
| `npm run test:e2e`     | `api/`  | `POST /claims` de bout en bout, MongoDB doit tourner |
| `npm test`             | `web/`  | intercepteur, formulaire et écran gestionnaire       |
| `npm run lint`         | racine  | ESLint sur les deux projets (dépendances installées) |
| `npm run format:check` | racine  | Prettier                                             |

## Choix techniques

- **Historique dans le document du sinistre** : le statut et son historique s'écrivent en une seule opération, sans transaction.
- **Changement de statut conditionnel** : la mise à jour ne s'applique que si le statut n'a pas bougé depuis sa lecture. Deux gestionnaires ne peuvent pas prendre deux décisions contraires.
- **Transitions envoyées par l'API** : chaque sinistre contient `allowedTransitions`. Le front affiche les boutons sans connaître la règle.
- **Erreurs métier indépendantes du HTTP** : un filtre NestJS les traduit en codes HTTP. Le front s'appuie sur un `code` stable, pas sur le message.
- **Routes protégées par défaut** : une route est privée sauf si elle porte `@Public()`.
- **Dates en jours, à l'heure de Paris** : un sinistre déclaré juste après minuit n'est pas pris pour un sinistre futur.
- **Deux health checks** : une panne de MongoDB retire l'API du trafic sans la redémarrer.

## Limites et améliorations possibles

- **Authentification** : elle est simulée, n'importe qui peut envoyer n'importe quel identifiant. En production, le guard vérifierait un JWT émis par un fournisseur d'identité.
- **Tests d'intégration** : ils ne couvrent que `POST /claims`. La liste et le changement de statut restent à ajouter.
- **CI** : lancer lint, tests et construction des images à chaque pull request.
- **Montants** : ils sont stockés en euros décimaux, ce qui suffit pour un seuil. Des calculs demanderaient des centimes entiers.
- **Doubles déclarations** : une clé d'idempotence éviterait de créer deux sinistres si une requête est renvoyée.
- **Confirmation** : accepter ou refuser un sinistre est définitif et se fait aujourd'hui en un clic.
- **Pagination** : des curseurs seraient plus rapides que des numéros de page sur un très gros volume.
- **Observabilité** : logs structurés, métriques et identifiant de requête.
