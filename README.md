# MySinistre

Application de déclaration et de suivi de sinistres pour une assurance habitation et auto.

Projet d'apprentissage, construit étape par étape : NestJS et MongoDB côté API, Angular côté front, Docker pour l'exécution.

## Fonctionnalités visées

**Client**

- consulter ses contrats ;
- déclarer un sinistre sur un contrat ;
- suivre ses sinistres et leur statut.

**Gestionnaire**

- consulter tous les sinistres ;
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

## Structure

| Dossier | Contenu                               |
| ------- | ------------------------------------- |
| `api/`  | API NestJS (à venir)                  |
| `web/`  | Front Angular (à venir)               |
| racine  | Outillage partagé : lint et formatage |

## Prérequis

- Node.js 24 (`nvm install` lit la version dans `.nvmrc`)
- Docker et Docker Compose

## Qualité du code

```bash
npm install
npm run lint
npm run format:check
```
