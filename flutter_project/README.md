# ShopVerse — Flutter & Riverpod E-Commerce

> Application e-commerce Flutter production-grade utilisant **Riverpod exclusivement** comme state management. Architecture en couches, gestion complete AsyncValue, persistence locale des favoris, panier, filtres/tri, profil mock et animations.

---

## Architecture en couches (Separation of Concerns)

```
lib/
├── main.dart                 # ProviderScope racine
├── models/                   # Entites immuables
│   ├── product.dart          # Product, ProductColor
│   ├── cart_item.dart        # CartItem, CartState
│   ├── filter_state.dart     # FilterState, SortOption
│   └── user_profile.dart     # UserProfile, Order, UserAddress
├── repositories/             # Sources de donnees (injection via Provider)
│   ├── product_repository.dart   # ProductRepository (abstract) + MockProductRepository (Future.delayed 600ms)
│   └── storage_repository.dart   # StorageRepository (abstract) + SharedPreferencesStorageRepository
├── providers/                # Toute la logique metier Riverpod
│   ├── products_provider.dart
│   ├── cart_provider.dart
│   ├── favorites_provider.dart
│   ├── user_profile_provider.dart
│   └── theme_provider.dart
├── router/app_router.dart    # GoRouter + Provider<GoRouter>
├── theme/app_theme.dart      # Material 3 light/dark + GoogleFonts
├── widgets/
│   ├── product_card.dart     # Animation scale + check sur add to cart (bonus)
│   └── async_value_widget.dart # Gestion centralisee loading/error avec retry
└── screens/
    ├── home_screen.dart          # FlashSale + Featured via AsyncValue
    ├── catalog_screen.dart       # Search + filtre + tri + AsyncValue
    ├── product_detail_screen.dart # Hero + couleurs + quantite + animation add
    ├── cart_screen.dart          # Dismissible + quantite + coupon + checkout
    ├── favorites_screen.dart     # Persistence + AsyncValue
    ├── profile_screen.dart       # Orders + adresses + theme toggle
    └── checkout_success_screen.dart
```

**Principes SOLID :** Widgets = UI seule, Providers = logique metier, Repositories = acces donnees. Aucun `setState` metier, tout passe par Riverpod.

---

## Providers Riverpod — 15 providers distincts (>=5 requis)

| # | Provider | Type | Role |
|---|----------|------|------|
| 1 | `productRepositoryProvider` | `Provider<ProductRepository>` | DI du repository mock |
| 2 | `productsFutureProvider` | `FutureProvider<List<Product>>` | Fetch async, expose `AsyncValue<List<Product>>` avec latency 600ms, gere loading/error |
| 3 | `filterStateProvider` | `StateNotifierProvider<FilterNotifier, FilterState>` | Search, category, min/max price, minRating, onlyInStock, sortBy |
| 4 | `filteredProductsProvider` | `Provider<AsyncValue<List<Product>>>` | Computed : combine `productsFutureProvider` + `filterStateProvider` via `whenData` (filtrage + tri) |
| 5 | `featuredProductsProvider` | `Provider<AsyncValue<List<Product>>>` | Filtre `isFeatured` |
| 6 | `flashSaleProductsProvider` | `Provider<AsyncValue<List<Product>>>` | Filtre `isFlashSale` |
| 7 | `cartProvider` | `StateNotifierProvider<CartNotifier, CartState>` | addItem / updateQuantity / removeItem / clear / applyCoupon (SAVE20/WELCOME10) + calcul subtotal/discount/total |
| 8 | `cartCountProvider` | `Provider<int>` | Derive `cart.totalQuantity` (badge) |
| 9 | `cartTotalProvider` | `Provider<double>` | Derive `cart.total` |
| 10 | `storageRepositoryProvider` | `Provider<StorageRepository>` | DI SharedPreferences |
| 11 | `favoritesProvider` | `StateNotifierProvider<FavoritesNotifier, Set<String>>` | Toggle + persistence `SharedPreferences` |
| 12 | `favoriteProductsProvider` | `Provider<AsyncValue<List<Product>>>` | Computed favoris via `whenData` |
| 13 | `themeModeProvider` | `StateNotifierProvider<ThemeModeNotifier, ThemeMode>` | Light/Dark |
| 14 | `userProfileProvider` | `StateNotifierProvider<UserProfileNotifier, UserProfile>` | Mock user + `addOrderFromCart` (checkout) |
| 15 | `routerProvider` | `Provider<GoRouter>` | GoRouter avec `StatefulShellRoute.indexedStack` |

**Types Riverpod utilises :** `Provider`, `FutureProvider`, `StateNotifierProvider` — Riverpod exclusif (aucun Bloc/Provider/GetX).

---

## Fonctionnalites

- **Catalogue** (`/catalog`): recherche instantanee, chips categories, modal filtres (tri popularite/prix/rating/newest, slider prix, slider note, switch stock), toggle grid/list, gestion `AsyncValue.when` + bouton Reessayer.
- **Detail** (`/product/:id`): Hero image, badge stock, variantes couleurs, specs table, stepper quantite, animation bounce + check vert lors de l''ajout (bonus).
- **Panier** (`/cart`): Dismissible swipe-to-delete, stepper quantite, coupon SAVE20/WELCOME10, recap subtotal/remise/livraison gratuite/total, checkout → cree Order dans profil + clear cart + animation.
- **Favoris** (`/favorites`): grille `AsyncValue`, persistance `SharedPreferences`, bouton "Tout ajouter au panier", empty state.
- **Profil** (`/profile`): membre Gold + points, historique commandes, adresses, toggle theme.
- **Home** (`/`): banniere promo, carrousel ventes flash, grille tendance, badge panier temps reel, pull-to-refresh.

---

## Gestion AsyncValue & erreurs

Tous les flux async passent par `FutureProvider` → `AsyncValue` → `AsyncValueWidget` (`value.when(data/loading/error)`). Exemple `catalog_screen.dart:148` affiche `CircularProgressIndicator` en loading et carte d''erreur avec `onRetry: () => ref.refresh(productsFutureProvider)`.

---

## Persistance

Favoris via `SharedPreferencesStorageRepository` (`shared_preferences: ^2.2.3`): `loadFavorites()` au init du `FavoritesNotifier`, `saveFavorites()` a chaque toggle.

---

## Bonus — Animations cart add

- `ProductCard` (`widgets/product_card.dart:13`): `ConsumerStatefulWidget` + `AnimationController` 300ms `Curves.elasticOut`, `ScaleTransition` 1.0→1.3 + passage vert `Icons.check_rounded`.
- `ProductDetailScreen` (`screens/product_detail_screen.dart:18`): meme principe + `AnimatedSwitcher` sur le bouton bottomSheet.

---

## Lancer le projet

```bash
cd flutter_project
flutter pub get
flutter run
# Tests
flutter analyze
```

**pubspec.yaml** : `flutter_riverpod: ^2.5.1`, `go_router: ^14.8.1`, `shared_preferences: ^2.2.3`, `google_fonts`, `intl`.

---

## Livraison

Repo public GitHub — branche `main`. Toute la logique metier est dans `providers/` et `repositories/`, UI dans `screens/`/`widgets/`.
