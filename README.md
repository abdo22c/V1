# Gestion de stock · V1

Application de démonstration du sprint 1. Après connexion, le catalogue affiche les produits, leurs références, leurs catégories et les quantités disponibles.

## Démarrage local

Installez Node.js 24, puis exécutez ces commandes dans le dossier du projet.

```sh
npm ci
npm start
```

Ouvrez [l’application locale](http://127.0.0.1:3000). SQLite initialise 16 produits et 4 catégories au premier démarrage.

| Compte de démonstration | Identifiant | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin` | `Admin123!` |
| Employé | `lucas` | `Stock123!` |

Ces comptes sont publics et réservés à une démonstration locale avec des données fictives.

## Parcours de présentation

1. **GST-2** · Connectez-vous avec le compte administrateur.
2. **GST-6 et GST-7** · Consultez le catalogue, saisissez « ecran » pour trouver « Écran Dell » puis effacez la recherche.
3. **GST-14** · Créez une catégorie « Photo ». Vous pouvez la renommer et la supprimer tant qu’elle est vide.
4. **GST-3** · Ajoutez une caméra dans « Photo » avec la référence CAM-1 et un stock initial de 12.
5. **GST-4 et GST-5** · Modifiez le nom, vérifiez que la quantité reste à 12, puis confirmez la suppression du produit.
6. **GST-16** · Créez, modifiez et supprimez un compte employé. Reconnectez-vous avec le compte lucas pour vérifier que le menu Employés est réservé à l’administrateur.

## Tests

Avec Google Chrome installé, lancez `npm test`. Les huit tests par story et le parcours de démonstration utilisent chacun une base SQLite en mémoire indépendante.
