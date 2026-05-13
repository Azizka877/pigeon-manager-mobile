# pigeon-manager-mobile
# Pigeon Manager Mobile

Application mobile de gestion de colombier pour éleveurs de pigeons voyageurs. Développée avec **Expo (React Native)** et connectée à une API Django REST.

---

## 📱 Fonctionnalités

| Module | Description |
|--------|-------------|
| **Dashboard** | Statistiques globales, accès rapide aux cages, pigeons, tâches |
| **Pigeons** | Liste, détail (généalogie, palmarès, santé), ajout, modification, suppression |
| **Cages** | Grille 2 colonnes, détail avec historique, occupation/libération, création |
| **Couples** | Formation de couples (mâle + femelle + casier + date), liste et détail |
| **Reproductions** | Suivi des pontes, éclosion prévue (J-18), bagues des pigeonneauex, filtres (tout/en cours/éclos/échec) |
| **Sorties** | Déclaration vente/décès/perte, prix, acheteur, cause, circonstances |
| **Profil** | Informations utilisateur, changement mot de passe, logout |

---

## 🏗️ Architecture
pigeon-manager-mobile/
├── app/                          # Expo Router (file-based routing)
│   ├── (public)/                 # Routes sans auth (login, register)
│   └── (dashboard)/              # Routes protégées avec bottom tabs
│       ├── index.tsx             # Dashboard
│       ├── pigeons/              # CRUD pigeons
│       ├── cages/                # CRUD cages
│       ├── couples/              # CRUD couples
│       ├── reproductions/        # CRUD reproductions
│       ├── sorties/              # CRUD sorties
│       └── profile/              # Profil utilisateur
├── src/
│   ├── api/client.ts             # Axios + interceptors JWT
│   ├── hooks/                    # React Query hooks (usePigeons, useCages, etc.)
│   ├── stores/                   # Zustand (authStore, uiStore)
│   └── types/index.ts            # Types TypeScript
├── metro.config.js               # Configuration Metro
├── babel.config.js               # Configuration Babel
└── app.json                      # Configuration Expo


## 🚀 Installation & Lancement

### Prérequis
- Node.js ≥ 18
- Expo CLI : `npm install -g expo-cli`
- EAS CLI (pour builds) : `npm install -g eas-cli`

### Installation


git clone https://github.com/Azizka877/pigeon-manager-mobile.git
cd pigeon-manager-mobile
npm install

Lancer en développement

npx expo start --clear
Scanne le QR code avec Expo Go (iOS/Android).
📦 Build & Déploiement
APK Preview (test interne)


eas build --platform android --profile preview


Production (Google Play Store)

eas build --platform android --profile production
🔧 Stack Technique
Table
Technologie	Usage
Expo SDK 54	Framework React Native
Expo Router	Navigation file-based
React Query	Cache, invalidation, mutations
Zustand	State management (auth)
Axios	HTTP client + interceptors JWT
AsyncStorage	Persistance tokens
DateTimePicker	Sélecteurs de date natifs
Ionicons	Icônes vectorielles
🔐 Authentification
JWT Access/Refresh tokens
Interceptors Axios pour renouvellement automatique
AsyncStorage pour persistance
Guard sur routes (dashboard) via AuthInitializer
🎨 Design
Design system Stitch avec :
Couleur principale : #0F766E (teal)
Cartes blanches avec ombres subtiles
Typographie : Inter/SF Pro style
Badges colorés par statut
FAB (Floating Action Button) pour création
🌐 API Backend
URL : https://pigeon-manager-back.onrender.com/api
Tech : Django REST Framework
Auth : JWT (SimpleJWT)
Endpoints : pigeons, cages, couples, reproductions, sorties, users




👤 Auteur
Abdoul Aziz KA — @Azizka877