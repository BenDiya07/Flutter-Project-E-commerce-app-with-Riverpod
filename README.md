# ShopVerse — Flutter E-Commerce Application with Riverpod

> **ShopVerse** is a modern, production-grade Flutter e-commerce application built strictly using **Riverpod 2.5+** as the state management solution, following a clean, layered architecture with full `AsyncValue` handling, local persistence for favorites, shopping cart management with discount coupons, dynamic filtering/sorting, and a mock user profile.

---

## 🏗️ Architecture & State Management (Riverpod)

The application adheres to a clean **Layered Architecture (Separation of Concerns)**:

```
lib/
├── models/             # Immutable data classes (Product, CartItem, CartState, UserProfile, FilterState)
├── repositories/       # Data sources & local persistence (ProductRepository, StorageRepository)
├── providers/          # Riverpod State Notifiers, FutureProviders, Computed Providers
├── router/             # GoRouter with StatefulShellRoute for persistent bottom navigation
├── theme/              # Material 3 Light & Dark themes with GoogleFonts
├── widgets/            # Reusable UI components & AsyncValueWidget
└── screens/            # UI Views (Home, Catalog, ProductDetail, Cart, Favorites, Profile, CheckoutSuccess)
```

---

## ⚡ Riverpod Providers Implemented (6 Distinct Providers)

| Provider Name | Type | Purpose & Lifecycle |
|---|---|---|
| **`productsFutureProvider`** | `FutureProvider<List<Product>>` | Fetches products asynchronously from `ProductRepository` with realistic latency simulation and exposes an `AsyncValue<List<Product>>` to handle Data, Loading and Error states. |
| **`filterStateProvider`** | `StateNotifierProvider<FilterNotifier, FilterState>` | Manages the active search query, category selection, price range sliders, min rating, stock filters, and sorting option (`popularity`, `priceAsc`, `priceDesc`, `rating`, `newest`). |
| **`filteredProductsProvider`** | `Provider<AsyncValue<List<Product>>>` | **Computed Provider** combining `productsFutureProvider` and `filterStateProvider` to provide reactive, instantaneous search and filter updates. |
| **`cartProvider`** | `StateNotifierProvider<CartNotifier, CartState>` | Manages the immutable `CartState`: adding items, removing items, updating quantities, applying discount promo codes (`SAVE20`, `WELCOME10`), order subtotal/total calculations, and clearing. |
| **`favoritesProvider`** | `StateNotifierProvider<FavoritesNotifier, Set<String>>` | Manages saved favorite items and persists them locally via `StorageRepository` (`SharedPreferences`). |
| **`userProfileProvider`** | `StateNotifierProvider<UserProfileNotifier, UserProfile>` | Manages user profile data, reward points, addresses, and registers completed orders from checkout. |
| **`themeModeProvider`** | `StateNotifierProvider<ThemeModeNotifier, ThemeMode>` | Controls active application theme (`ThemeMode.dark` / `ThemeMode.light`). |

---

## 📱 Features & Screens

1. **Home Screen (`/`)**:
   - Hero promotional banner with gradient backdrop
   - Flash Sales horizontal carousel with countdown timer
   - Featured trending products grid
   - Real-time cart badge counter
2. **Catalog Screen (`/catalog`)**:
   - Instant search bar with live debounce
   - Horizontal category chips (`All`, `Audio`, `Electronics`, `Fashion`, `Accessories`, `Home`)
   - Modal Bottom Sheet for advanced filters (Price range, minimum rating, sorting)
   - Grid / List view toggle
   - Full `AsyncValue` handling with retry button on network error
3. **Product Detail Screen (`/product/:id`)**:
   - Large image display with `Hero` transition
   - Color variant selector with active state indicators
   - Technical specifications table
   - Stock status badge
   - Sticky bottom action bar with quantity stepper and animated "Add to Cart"
4. **Shopping Cart Screen (`/cart`)**:
   - Dismissible cart items (slide-to-remove)
   - Item quantity increment / decrement
   - Promo coupon code validator (`SAVE20` = 20% off, `WELCOME10` = 10% off)
   - Order summary breakdown (Subtotal, Discount, Shipping, Total)
   - Checkout simulation registering new orders to profile
5. **Favorites Screen (`/favorites`)**:
   - Saved products grid with persistent local storage
   - Batch "Move all to cart" button
   - Empty state with CTA
6. **User Profile Screen (`/profile`)**:
   - Member tier badge & reward points
   - Live order history with status badges (`In Transit`, `Delivered`, `Processing`)
   - Saved shipping addresses
   - Instant Dark / Light theme switcher
7. **Checkout Success Screen (`/checkout-success`)**:
   - Animated checkmark celebration and order confirmation

---

## 🚀 How to Run Locally

Ensure you have Flutter SDK installed (`>= 3.0.0`):

```bash
# 1. Navigate to the project directory
cd flutter_project

# 2. Get packages
flutter pub get

# 3. Run the app
flutter run
```
# Flutter-Project-E-commerce-app-with-Riverpod
