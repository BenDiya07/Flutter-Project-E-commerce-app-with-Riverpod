export interface DartFile {
  name: string;
  path: string;
  category: 'main' | 'providers' | 'models' | 'repositories' | 'screens' | 'widgets' | 'router' | 'theme' | 'config';
  description: string;
  code: string;
}

export const FLUTTER_RIVERPOD_FILES: DartFile[] = [
  {
    name: 'pubspec.yaml',
    path: 'pubspec.yaml',
    category: 'config',
    description: 'Fichier de dépendances (Flutter Riverpod 2.5+, GoRouter, GoogleFonts, SharedPreferences)',
    code: `name: shopverse_riverpod_ecommerce
description: "A production-grade Flutter E-Commerce Application powered by Riverpod state management."
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  
  # State Management (Riverpod)
  flutter_riverpod: ^2.5.1
  
  # Navigation
  go_router: ^14.8.1
  
  # Typography & Design
  google_fonts: ^6.2.1
  
  # Local Storage Persistence for Favorites
  shared_preferences: ^2.2.3
  
  # Internationalization & Currency Formatting
  intl: ^0.19.0
  
  # UI Icons & Effects
  cupertino_icons: ^1.0.8

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
`
  },
  {
    name: 'main.dart',
    path: 'lib/main.dart',
    category: 'main',
    description: 'Point d\'entrée Flutter enveloppé dans ProviderScope avec écoute de themeModeProvider',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'router/app_router.dart';
import 'theme/app_theme.dart';
import 'providers/theme_provider.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Requirement: ProviderScope at root level is mandatory for Riverpod
  runApp(
    const ProviderScope(
      child: ShopVerseApp(),
    ),
  );
}

class ShopVerseApp extends ConsumerWidget {
  const ShopVerseApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Watch ThemeMode from Riverpod StateNotifierProvider
    final themeMode = ref.watch(themeModeProvider);
    // Watch GoRouter configuration from routerProvider
    final router = ref.watch(routerProvider);

    return MaterialApp.router(
      title: 'ShopVerse — Riverpod E-Commerce',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: themeMode,
      routerConfig: router,
    );
  }
}
`
  },
  {
    name: 'product.dart',
    path: 'lib/models/product.dart',
    category: 'models',
    description: 'Modèle Product immutable avec attributs riches, catégories et spécifications',
    code: `class ProductColor {
  final String name;
  final String hex;

  const ProductColor({required this.name, required this.hex});

  factory ProductColor.fromJson(Map<String, dynamic> json) {
    return ProductColor(
      name: json['name'] as String,
      hex: json['hex'] as String,
    );
  }

  Map<String, dynamic> toJson() => {'name': name, 'hex': hex};
}

class Product {
  final String id;
  final String title;
  final String subtitle;
  final String description;
  final double price;
  final double? originalPrice;
  final double rating;
  final int reviewCount;
  final String category;
  final String imageUrl;
  final List<String> additionalImages;
  final bool isFeatured;
  final bool isFlashSale;
  final int stock;
  final List<ProductColor> colors;
  final List<String> tags;
  final Map<String, String> specs;

  const Product({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.description,
    required this.price,
    this.originalPrice,
    required this.rating,
    required this.reviewCount,
    required this.category,
    required this.imageUrl,
    required this.additionalImages,
    this.isFeatured = false,
    this.isFlashSale = false,
    required this.stock,
    required this.colors,
    required this.tags,
    required this.specs,
  });

  bool get hasDiscount => originalPrice != null && originalPrice! > price;

  int get discountPercentage {
    if (!hasDiscount) return 0;
    return (((originalPrice! - price) / originalPrice!) * 100).round();
  }

  bool get inStock => stock > 0;

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] as String,
      title: json['title'] as String,
      subtitle: json['subtitle'] as String,
      description: json['description'] as String,
      price: (json['price'] as num).toDouble(),
      originalPrice: json['originalPrice'] != null
          ? (json['originalPrice'] as num).toDouble()
          : null,
      rating: (json['rating'] as num).toDouble(),
      reviewCount: json['reviewCount'] as int,
      category: json['category'] as String,
      imageUrl: json['imageUrl'] as String,
      additionalImages: List<String>.from(json['additionalImages'] ?? []),
      isFeatured: json['isFeatured'] as bool? ?? false,
      isFlashSale: json['isFlashSale'] as bool? ?? false,
      stock: json['stock'] as int,
      colors: (json['colors'] as List<dynamic>?)
              ?.map((c) => ProductColor.fromJson(c as Map<String, dynamic>))
              .toList() ??
          [],
      tags: List<String>.from(json['tags'] ?? []),
      specs: Map<String, String>.from(json['specs'] ?? {}),
    );
  }
}
`
  },
  {
    name: 'cart_item.dart',
    path: 'lib/models/cart_item.dart',
    category: 'models',
    description: 'Modèles CartItem et CartState immutable avec calculs automatiques',
    code: `import 'product.dart';

class CartItem {
  final Product product;
  final int quantity;
  final String? selectedColor;

  const CartItem({
    required this.product,
    required this.quantity,
    this.selectedColor,
  });

  double get totalPrice => product.price * quantity;

  CartItem copyWith({
    Product? product,
    int? quantity,
    String? selectedColor,
  }) {
    return CartItem(
      product: product ?? this.product,
      quantity: quantity ?? this.quantity,
      selectedColor: selectedColor ?? this.selectedColor,
    );
  }
}

class CartState {
  final List<CartItem> items;
  final String? appliedCoupon;
  final double discountRate; // e.g. 0.20 for 20%
  final double shippingCost;

  const CartState({
    this.items = const [],
    this.appliedCoupon,
    this.discountRate = 0.0,
    this.shippingCost = 0.0,
  });

  int get totalQuantity => items.fold(0, (sum, item) => sum + item.quantity);

  double get subtotal => items.fold(0.0, (sum, item) => sum + item.totalPrice);

  double get discountAmount => subtotal * discountRate;

  double get total => (subtotal - discountAmount + (subtotal > 0 ? shippingCost : 0.0)).clamp(0.0, double.infinity);

  bool get isEmpty => items.isEmpty;

  CartState copyWith({
    List<CartItem>? items,
    String? appliedCoupon,
    double? discountRate,
    double? shippingCost,
  }) {
    return CartState(
      items: items ?? this.items,
      appliedCoupon: appliedCoupon ?? this.appliedCoupon,
      discountRate: discountRate ?? this.discountRate,
      shippingCost: shippingCost ?? this.shippingCost,
    );
  }
}
`
  },
  {
    name: 'user_profile.dart',
    path: 'lib/models/user_profile.dart',
    category: 'models',
    description: 'Modèle UserProfile et Order pour l\'écran de profil',
    code: `class OrderItem {
  final String title;
  final int quantity;
  final double price;
  final String imageUrl;

  const OrderItem({
    required this.title,
    required this.quantity,
    required this.price,
    required this.imageUrl,
  });
}

class Order {
  final String id;
  final String date;
  final String status; // 'Delivered', 'In Transit', 'Processing'
  final double total;
  final int itemsCount;
  final List<OrderItem> items;

  const Order({
    required this.id,
    required this.date,
    required this.status,
    required this.total,
    required this.itemsCount,
    required this.items,
  });
}

class UserAddress {
  final String label;
  final String street;
  final String city;
  final bool isDefault;

  const UserAddress({
    required this.label,
    required this.street,
    required this.city,
    required this.isDefault,
  });
}

class UserProfile {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String avatarUrl;
  final String memberTier;
  final int rewardPoints;
  final List<UserAddress> addresses;
  final List<Order> orders;

  const UserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.avatarUrl,
    required this.memberTier,
    required this.rewardPoints,
    required this.addresses,
    required this.orders,
  });

  UserProfile copyWith({
    String? name,
    String? email,
    String? phone,
    String? avatarUrl,
    String? memberTier,
    int? rewardPoints,
    List<UserAddress>? addresses,
    List<Order>? orders,
  }) {
    return UserProfile(
      id: id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      memberTier: memberTier ?? this.memberTier,
      rewardPoints: rewardPoints ?? this.rewardPoints,
      addresses: addresses ?? this.addresses,
      orders: orders ?? this.orders,
    );
  }
}
`
  },
  {
    name: 'filter_state.dart',
    path: 'lib/models/filter_state.dart',
    category: 'models',
    description: 'État du filtrage et tri du catalogue de produits',
    code: `enum SortOption {
  popularity,
  priceAsc,
  priceDesc,
  rating,
  newest,
}

class FilterState {
  final String searchQuery;
  final String selectedCategory;
  final double minPrice;
  final double maxPrice;
  final double minRating;
  final SortOption sortBy;
  final bool onlyInStock;

  const FilterState({
    this.searchQuery = '',
    this.selectedCategory = 'All',
    this.minPrice = 0.0,
    this.maxPrice = 2000.0,
    this.minRating = 0.0,
    this.sortBy = SortOption.popularity,
    this.onlyInStock = false,
  });

  bool get hasActiveFilters =>
      searchQuery.isNotEmpty ||
      selectedCategory != 'All' ||
      minPrice > 0 ||
      maxPrice < 2000 ||
      minRating > 0 ||
      onlyInStock ||
      sortBy != SortOption.popularity;

  FilterState copyWith({
    String? searchQuery,
    String? selectedCategory,
    double? minPrice,
    double? maxPrice,
    double? minRating,
    SortOption? sortBy,
    bool? onlyInStock,
  }) {
    return FilterState(
      searchQuery: searchQuery ?? this.searchQuery,
      selectedCategory: selectedCategory ?? this.selectedCategory,
      minPrice: minPrice ?? this.minPrice,
      maxPrice: maxPrice ?? this.maxPrice,
      minRating: minRating ?? this.minRating,
      sortBy: sortBy ?? this.sortBy,
      onlyInStock: onlyInStock ?? this.onlyInStock,
    );
  }

  FilterState reset() => const FilterState();
}
`
  },
  {
    name: 'product_repository.dart',
    path: 'lib/repositories/product_repository.dart',
    category: 'repositories',
    description: 'Couche d\'accès aux données avec simulation de délai réseau et gestion d\'erreurs',
    code: `import '../models/product.dart';
import '../data/mock_products.dart';

abstract class ProductRepository {
  Future<List<Product>> fetchProducts({bool forceError = false});
  Future<Product> fetchProductById(String id);
}

class MockProductRepository implements ProductRepository {
  @override
  Future<List<Product>> fetchProducts({bool forceError = false}) async {
    // Simulate real network latency (e.g. 600ms)
    await Future.delayed(const Duration(milliseconds: 600));

    if (forceError) {
      throw Exception('Impossible de récupérer le catalogue de produits. Veuillez réessayer.');
    }

    return MOCK_PRODUCTS_DATA;
  }

  @override
  Future<Product> fetchProductById(String id) async {
    await Future.delayed(const Duration(milliseconds: 300));
    final product = MOCK_PRODUCTS_DATA.firstWhere(
      (p) => p.id == id,
      orElse: () => throw Exception('Produit introuvable (ID: $id)'),
    );
    return product;
  }
}
`
  },
  {
    name: 'storage_repository.dart',
    path: 'lib/repositories/storage_repository.dart',
    category: 'repositories',
    description: 'Couche de persistance locale pour les favoris et préférences',
    code: `import 'package:shared_preferences/shared_preferences.dart';

abstract class StorageRepository {
  Future<Set<String>> loadFavorites();
  Future<void> saveFavorites(Set<String> favoriteIds);
}

class SharedPreferencesStorageRepository implements StorageRepository {
  static const _favoritesKey = 'shopverse_favorite_ids';

  @override
  Future<Set<String>> loadFavorites() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final list = prefs.getStringList(_favoritesKey) ?? [];
      return list.toSet();
    } catch (_) {
      return {};
    }
  }

  @override
  Future<void> saveFavorites(Set<String> favoriteIds) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setStringList(_favoritesKey, favoriteIds.toList());
    } catch (_) {
      // Handle storage exception
    }
  }
}
`
  },
  {
    name: 'products_provider.dart',
    path: 'lib/providers/products_provider.dart',
    category: 'providers',
    description: 'Provider 1 & 2 : productsFutureProvider (AsyncValue) et filteredProductsProvider (Computed)',
    code: `import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../models/filter_state.dart';
import '../repositories/product_repository.dart';

// 1. Product Repository Provider (Dependency Injection)
final productRepositoryProvider = Provider<ProductRepository>((ref) {
  return MockProductRepository();
});

// 2. Products FutureProvider (Exposes AsyncValue<List<Product>>)
final productsFutureProvider = FutureProvider<List<Product>>((ref) async {
  final repository = ref.watch(productRepositoryProvider);
  return repository.fetchProducts();
});

// 3. Filter State Notifier & Provider
class FilterNotifier extends StateNotifier<FilterState> {
  FilterNotifier() : super(const FilterState());

  void setSearchQuery(String query) {
    state = state.copyWith(searchQuery: query);
  }

  void setCategory(String category) {
    state = state.copyWith(selectedCategory: category);
  }

  void setPriceRange(double min, double max) {
    state = state.copyWith(minPrice: min, maxPrice: max);
  }

  void setMinRating(double rating) {
    state = state.copyWith(minRating: rating);
  }

  void setSortOption(SortOption sortBy) {
    state = state.copyWith(sortBy: sortBy);
  }

  void toggleInStock(bool onlyInStock) {
    state = state.copyWith(onlyInStock: onlyInStock);
  }

  void resetFilters() {
    state = state.reset();
  }
}

final filterStateProvider = StateNotifierProvider<FilterNotifier, FilterState>((ref) {
  return FilterNotifier();
});

// 4. Filtered & Sorted Products Computed Provider
final filteredProductsProvider = Provider<AsyncValue<List<Product>>>((ref) {
  final productsAsync = ref.watch(productsFutureProvider);
  final filter = ref.watch(filterStateProvider);

  return productsAsync.whenData((products) {
    var result = products.where((product) {
      // Search Query Filter
      if (filter.searchQuery.isNotEmpty) {
        final q = filter.searchQuery.toLowerCase();
        final matchTitle = product.title.toLowerCase().contains(q);
        final matchSub = product.subtitle.toLowerCase().contains(q);
        final matchCategory = product.category.toLowerCase().contains(q);
        final matchTag = product.tags.any((t) => t.toLowerCase().contains(q));
        if (!matchTitle && !matchSub && !matchCategory && !matchTag) return false;
      }

      // Category Filter
      if (filter.selectedCategory != 'All' && product.category != filter.selectedCategory) {
        return false;
      }

      // Price Filter
      if (product.price < filter.minPrice || product.price > filter.maxPrice) {
        return false;
      }

      // Rating Filter
      if (product.rating < filter.minRating) {
        return false;
      }

      // Stock Filter
      if (filter.onlyInStock && !product.inStock) {
        return false;
      }

      return true;
    }).toList();

    // Sorting
    switch (filter.sortBy) {
      case SortOption.priceAsc:
        result.sort((a, b) => a.price.compareTo(b.price));
        break;
      case SortOption.priceDesc:
        result.sort((a, b) => b.price.compareTo(a.price));
        break;
      case SortOption.rating:
        result.sort((a, b) => b.rating.compareTo(a.rating));
        break;
      case SortOption.newest:
        // By stock or id reverse
        result.sort((a, b) => b.stock.compareTo(a.stock));
        break;
      case SortOption.popularity:
      default:
        result.sort((a, b) => b.reviewCount.compareTo(a.reviewCount));
        break;
    }

    return result;
  });
});

// 5. Featured Products Provider
final featuredProductsProvider = Provider<AsyncValue<List<Product>>>((ref) {
  final productsAsync = ref.watch(productsFutureProvider);
  return productsAsync.whenData((products) => products.where((p) => p.isFeatured).toList());
});

// 6. Flash Sale Products Provider
final flashSaleProductsProvider = Provider<AsyncValue<List<Product>>>((ref) {
  final productsAsync = ref.watch(productsFutureProvider);
  return productsAsync.whenData((products) => products.where((p) => p.isFlashSale).toList());
});
`
  },
  {
    name: 'cart_provider.dart',
    path: 'lib/providers/cart_provider.dart',
    category: 'providers',
    description: 'Provider 3 : cartProvider (StateNotifierProvider<CartNotifier, CartState>) avec calculs et coupons',
    code: `import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/cart_item.dart';
import '../models/product.dart';

class CartNotifier extends StateNotifier<CartState> {
  CartNotifier() : super(const CartState(shippingCost: 0.0)); // Free shipping

  void addItem(Product product, {int quantity = 1, String? selectedColor}) {
    final existingIndex = state.items.indexWhere(
      (item) => item.product.id == product.id && item.selectedColor == selectedColor,
    );

    if (existingIndex >= 0) {
      // Update quantity
      final existingItem = state.items[existingIndex];
      final updatedList = List<CartItem>.from(state.items);
      updatedList[existingIndex] = existingItem.copyWith(
        quantity: existingItem.quantity + quantity,
      );
      state = state.copyWith(items: updatedList);
    } else {
      // Add new item
      final newItem = CartItem(
        product: product,
        quantity: quantity,
        selectedColor: selectedColor ?? (product.colors.isNotEmpty ? product.colors.first.name : null),
      );
      state = state.copyWith(items: [...state.items, newItem]);
    }
  }

  void updateQuantity(String productId, int newQuantity, {String? selectedColor}) {
    if (newQuantity <= 0) {
      removeItem(productId, selectedColor: selectedColor);
      return;
    }

    final updatedList = state.items.map((item) {
      if (item.product.id == productId && (selectedColor == null || item.selectedColor == selectedColor)) {
        return item.copyWith(quantity: newQuantity);
      }
      return item;
    }).toList();

    state = state.copyWith(items: updatedList);
  }

  void removeItem(String productId, {String? selectedColor}) {
    final updatedList = state.items.where(
      (item) => !(item.product.id == productId && (selectedColor == null || item.selectedColor == selectedColor)),
    ).toList();

    state = state.copyWith(items: updatedList);
  }

  bool applyCoupon(String code) {
    final upper = code.trim().toUpperCase();
    if (upper == 'SAVE20') {
      state = state.copyWith(appliedCoupon: 'SAVE20 (20% OFF)', discountRate: 0.20);
      return true;
    } else if (upper == 'WELCOME10') {
      state = state.copyWith(appliedCoupon: 'WELCOME10 (10% OFF)', discountRate: 0.10);
      return true;
    }
    return false;
  }

  void removeCoupon() {
    state = state.copyWith(appliedCoupon: null, discountRate: 0.0);
  }

  void clearCart() {
    state = const CartState();
  }
}

final cartProvider = StateNotifierProvider<CartNotifier, CartState>((ref) {
  return CartNotifier();
});

// Computed Count Provider
final cartCountProvider = Provider<int>((ref) {
  final cart = ref.watch(cartProvider);
  return cart.totalQuantity;
});

// Computed Total Provider
final cartTotalProvider = Provider<double>((ref) {
  final cart = ref.watch(cartProvider);
  return cart.total;
});
`
  },
  {
    name: 'favorites_provider.dart',
    path: 'lib/providers/favorites_provider.dart',
    category: 'providers',
    description: 'Provider 4 : favoritesProvider persisté localement avec StorageRepository',
    code: `import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/product.dart';
import '../repositories/storage_repository.dart';
import 'products_provider.dart';

final storageRepositoryProvider = Provider<StorageRepository>((ref) {
  return SharedPreferencesStorageRepository();
});

class FavoritesNotifier extends StateNotifier<Set<String>> {
  final StorageRepository _storageRepository;

  FavoritesNotifier(this._storageRepository) : super({}) {
    _loadFromStorage();
  }

  Future<void> _loadFromStorage() async {
    final savedFavorites = await _storageRepository.loadFavorites();
    state = savedFavorites;
  }

  Future<void> toggleFavorite(String productId) async {
    final updated = Set<String>.from(state);
    if (updated.contains(productId)) {
      updated.remove(productId);
    } else {
      updated.add(productId);
    }
    state = updated;
    await _storageRepository.saveFavorites(updated);
  }

  bool isFavorite(String productId) => state.contains(productId);

  Future<void> clearAll() async {
    state = {};
    await _storageRepository.saveFavorites({});
  }
}

final favoritesProvider = StateNotifierProvider<FavoritesNotifier, Set<String>>((ref) {
  final storage = ref.watch(storageRepositoryProvider);
  return FavoritesNotifier(storage);
});

// Computed Favorites Products List Provider
final favoriteProductsProvider = Provider<AsyncValue<List<Product>>>((ref) {
  final favoritesIds = ref.watch(favoritesProvider);
  final productsAsync = ref.watch(productsFutureProvider);

  return productsAsync.whenData(
    (products) => products.where((p) => favoritesIds.contains(p.id)).toList(),
  );
});
`
  },
  {
    name: 'user_profile_provider.dart',
    path: 'lib/providers/user_profile_provider.dart',
    category: 'providers',
    description: 'Provider 5 : userProfileProvider gérant le profil, les commandes et adresses',
    code: `import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/user_profile.dart';
import '../models/cart_item.dart';

class UserProfileNotifier extends StateNotifier<UserProfile> {
  UserProfileNotifier()
      : super(
          const UserProfile(
            id: 'usr-902',
            name: 'Bénit Diyavanga',
            email: 'benitdiyavanga@gmail.com',
            phone: '+33 6 12 34 56 78',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            memberTier: 'Gold Member',
            rewardPoints: 1250,
            addresses: [
              UserAddress(
                label: 'Domicile (Principal)',
                street: '142 Avenue des Champs-Élysées',
                city: '75008 Paris, France',
                isDefault: true,
              ),
              UserAddress(
                label: 'Bureau Tech Lab',
                street: '18 Rue de la Paix',
                city: '75002 Paris, France',
                isDefault: false,
              ),
            ],
            orders: [
              Order(
                id: 'CMD-84920',
                date: 'Hier à 14:32',
                status: 'In Transit',
                total: 349.99,
                itemsCount: 1,
                items: [
                  OrderItem(
                    title: 'Sony WH-1000XM5 Wireless ANC',
                    quantity: 1,
                    price: 349.99,
                    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
                  ),
                ],
              ),
              Order(
                id: 'CMD-79104',
                date: '18 Août 2026',
                status: 'Delivered',
                total: 239.00,
                itemsCount: 1,
                items: [
                  OrderItem(
                    title: 'Sac à Dos Bellroy Transit 28L',
                    quantity: 1,
                    price: 239.00,
                    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80',
                  ),
                ],
              ),
            ],
          ),
        );

  void addOrderFromCart(CartState cart) {
    if (cart.isEmpty) return;

    final newOrder = Order(
      id: 'CMD-\${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
      date: 'À l\'instant',
      status: 'Processing',
      total: cart.total,
      itemsCount: cart.totalQuantity,
      items: cart.items
          .map(
            (i) => OrderItem(
              title: i.product.title,
              quantity: i.quantity,
              price: i.product.price,
              imageUrl: i.product.imageUrl,
            ),
          )
          .toList(),
    );

    state = state.copyWith(
      orders: [newOrder, ...state.orders],
      rewardPoints: state.rewardPoints + (cart.total * 2).round(),
    );
  }

  void updateName(String newName) {
    state = state.copyWith(name: newName);
  }
}

final userProfileProvider = StateNotifierProvider<UserProfileNotifier, UserProfile>((ref) {
  return UserProfileNotifier();
});
`
  },
  {
    name: 'theme_provider.dart',
    path: 'lib/providers/theme_provider.dart',
    category: 'providers',
    description: 'Provider 6 : themeModeProvider gérant la bascule Thème Sombre / Thème Clair',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class ThemeModeNotifier extends StateNotifier<ThemeMode> {
  ThemeModeNotifier() : super(ThemeMode.dark);

  void toggleTheme() {
    state = state == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
  }

  void setDark() => state = ThemeMode.dark;
  void setLight() => state = ThemeMode.light;
}

final themeModeProvider = StateNotifierProvider<ThemeModeNotifier, ThemeMode>((ref) {
  return ThemeModeNotifier();
});
`
  },
  {
    name: 'app_router.dart',
    path: 'lib/router/app_router.dart',
    category: 'router',
    description: 'Configuration GoRouter avec navigation par onglets persistants et routes paramétrées',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../screens/main_shell_screen.dart';
import '../screens/home_screen.dart';
import '../screens/catalog_screen.dart';
import '../screens/cart_screen.dart';
import '../screens/favorites_screen.dart';
import '../screens/profile_screen.dart';
import '../screens/product_detail_screen.dart';
import '../screens/checkout_success_screen.dart';

final GlobalKey<NavigatorState> _rootNavigatorKey = GlobalKey<NavigatorState>();

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: '/',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return MainShellScreen(navigationShell: navigationShell);
        },
        branches: [
          // Branch 0: Home
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/',
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          // Branch 1: Catalog
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/catalog',
                builder: (context, state) => const CatalogScreen(),
              ),
            ],
          ),
          // Branch 2: Cart
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/cart',
                builder: (context, state) => const CartScreen(),
              ),
            ],
          ),
          // Branch 3: Favorites
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/favorites',
                builder: (context, state) => const FavoritesScreen(),
              ),
            ],
          ),
          // Branch 4: Profile
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/profile',
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),
      // Direct Product Detail Route
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: '/product/:id',
        builder: (context, state) {
          final productId = state.pathParameters['id'] ?? '';
          return ProductDetailScreen(productId: productId);
        },
      ),
      // Checkout Success Route
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: '/checkout-success',
        builder: (context, state) => const CheckoutSuccessScreen(),
      ),
    ],
  );
});
`
  },
  {
    name: 'app_theme.dart',
    path: 'lib/theme/app_theme.dart',
    category: 'theme',
    description: 'Thèmes Material 3 raffinés Dark & Light avec GoogleFonts',
    code: `import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  static const Color primary = Color(0xFF6366F1); // Vibrant Indigo
  static const Color primaryDark = Color(0xFF4F46E5);
  static const Color accent = Color(0xFF10B981); // Emerald
  static const Color secondary = Color(0xFFF43F5E); // Rose
  
  static final ThemeData darkTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    colorScheme: const ColorScheme.dark(
      primary: primary,
      secondary: accent,
      surface: Color(0xFF12141C),
      background: Color(0xFF0B0C10),
      error: Color(0xFFEF4444),
    ),
    scaffoldBackgroundColor: const Color(0xFF0B0C10),
    cardColor: const Color(0xFF181A24),
    textTheme: GoogleFonts.plusJakartaSansTextTheme(
      ThemeData(brightness: Brightness.dark).textTheme,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Color(0xFF0B0C10),
      elevation: 0,
      centerTitle: false,
    ),
  );

  static final ThemeData lightTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    colorScheme: const ColorScheme.light(
      primary: primary,
      secondary: accent,
      surface: Colors.white,
      background: Color(0xFFF8F9FC),
      error: Color(0xFFEF4444),
    ),
    scaffoldBackgroundColor: const Color(0xFFF8F9FC),
    cardColor: Colors.white,
    textTheme: GoogleFonts.plusJakartaSansTextTheme(
      ThemeData(brightness: Brightness.light).textTheme,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.white,
      elevation: 0,
      centerTitle: false,
    ),
  );
}
`
  },
  {
    name: 'async_value_widget.dart',
    path: 'lib/widgets/async_value_widget.dart',
    category: 'widgets',
    description: 'Widget générique gérant les états de chargement (shimmer), d\'erreur (retry) et de données AsyncValue',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AsyncValueWidget<T> extends StatelessWidget {
  final AsyncValue<T> value;
  final Widget Function(T data) data;
  final Widget Function(Object error, StackTrace stackTrace)? error;
  final Widget Function()? loading;
  final VoidCallback? onRetry;

  const AsyncValueWidget({
    super.key,
    required this.value,
    required this.data,
    this.error,
    this.loading,
    this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return value.when(
      data: data,
      loading: () =>
          loading != null
              ? loading!()
              : const Center(
                  child: Padding(
                    padding: EdgeInsets.all(32.0),
                    child: CircularProgressIndicator.adaptive(),
                  ),
                ),
      error: (e, st) =>
          error != null
              ? error!(e, st)
              : Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.error_outline_rounded, size: 48, color: Colors.redAccent),
                        const SizedBox(height: 12),
                        Text(
                          'Une erreur est survenue',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          e.toString(),
                          textAlign: TextAlign.center,
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Colors.grey),
                        ),
                        if (onRetry != null) ...[
                          const SizedBox(height: 16),
                          ElevatedButton.icon(
                            onPressed: onRetry,
                            icon: const Icon(Icons.refresh_rounded, size: 18),
                            label: const Text('Réessayer'),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
    );
  }
}
`
  },
  {
    name: 'product_card.dart',
    path: 'lib/widgets/product_card.dart',
    category: 'widgets',
    description: 'Carte de produit avec Hero, gestion des favoris Riverpod, badge de promo et micro-animation panier',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../models/product.dart';
import '../providers/favorites_provider.dart';
import '../providers/cart_provider.dart';

class ProductCard extends ConsumerWidget {
  final Product product;
  final VoidCallback? onAddToCart;

  const ProductCard({
    super.key,
    required this.product,
    this.onAddToCart,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isFavorite = ref.watch(favoritesProvider).contains(product.id);
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: () => context.push('/product/\${product.id}'),
      child: Container(
        decoration: BoxDecoration(
          color: theme.cardColor,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: theme.dividerColor.withOpacity(0.08)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Image with Badges & Favorite Heart
            Stack(
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(18)),
                  child: AspectRatio(
                    aspectRatio: 1.1,
                    child: Hero(
                      tag: 'product-img-\${product.id}',
                      child: Image.network(
                        product.imageUrl,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => Container(
                          color: Colors.grey.shade800,
                          child: const Icon(Icons.broken_image_rounded, color: Colors.grey),
                        ),
                      ),
                    ),
                  ),
                ),
                // Discount / Flash Sale Badge
                if (product.hasDiscount)
                  Positioned(
                    top: 10,
                    left: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF43F5E),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        '-\${product.discountPercentage}%',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                // Favorite Button
                Positioned(
                  top: 10,
                  right: 10,
                  child: GestureDetector(
                    onTap: () {
                      ref.read(favoritesProvider.notifier).toggleFavorite(product.id);
                    },
                    child: Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.5),
                        shape: BoxShape.circle,
                      ),
                      child: AnimatedScale(
                        duration: const Duration(milliseconds: 200),
                        scale: isFavorite ? 1.15 : 1.0,
                        child: Icon(
                          isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                          color: isFavorite ? const Color(0xFFF43F5E) : Colors.white,
                          size: 18,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),

            // Content Details
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.category.toUpperCase(),
                    style: TextStyle(
                      color: theme.colorScheme.primary,
                      fontSize: 9,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.8,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    product.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                  ),
                  const SizedBox(height: 6),
                  
                  // Rating row
                  Row(
                    children: [
                      const Icon(Icons.star_rounded, size: 14, color: Colors.amber),
                      const SizedBox(width: 3),
                      Text(
                        product.rating.toString(),
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '(\${product.reviewCount})',
                        style: TextStyle(fontSize: 10, color: Colors.grey.shade500),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),

                  // Price and Quick Add Button
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '\$\${product.price.toStringAsFixed(2)}',
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                          if (product.originalPrice != null)
                            Text(
                              '\$\${product.originalPrice!.toStringAsFixed(2)}',
                              style: TextStyle(
                                fontSize: 10,
                                decoration: TextDecoration.lineThrough,
                                color: Colors.grey.shade500,
                              ),
                            ),
                        ],
                      ),
                      
                      // Animated Quick Add to Cart Button
                      IconButton.filled(
                        style: IconButton.styleFrom(
                          backgroundColor: theme.colorScheme.primary,
                          padding: const EdgeInsets.all(6),
                          minimumSize: const Size(32, 32),
                        ),
                        onPressed: () {
                          ref.read(cartProvider.notifier).addItem(product);
                          if (onAddToCart != null) onAddToCart!();
                          ScaffoldMessenger.of(context).hideCurrentSnackBar();
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('\${product.title} ajouté au panier !'),
                              duration: const Duration(seconds: 1),
                              behavior: SnackBarBehavior.floating,
                            ),
                          );
                        },
                        icon: const Icon(Icons.add_shopping_cart_rounded, size: 16, color: Colors.white),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'cart_screen.dart',
    path: 'lib/screens/cart_screen.dart',
    category: 'screens',
    description: 'Écran Panier connecté à cartProvider avec gestion des quantités, codes promo et passage en caisse',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/cart_provider.dart';
import '../providers/user_profile_provider.dart';

class CartScreen extends ConsumerStatefulWidget {
  const CartScreen({super.key});

  @override
  ConsumerState<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends ConsumerState<CartScreen> {
  final TextEditingController _couponController = TextEditingController();
  bool _isCheckingOut = false;

  @override
  void dispose() {
    _couponController.dispose();
    super.dispose();
  }

  void _handleApplyCoupon() {
    final success = ref.read(cartProvider.notifier).applyCoupon(_couponController.text);
    if (success) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Code promo appliqué avec succès !'),
          backgroundColor: Colors.green,
        ),
      );
      _couponController.clear();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Code promo invalide. Essayez SAVE20 ou WELCOME10.'),
          backgroundColor: Colors.redAccent,
        ),
      );
    }
  }

  Future<void> _handleCheckout() async {
    final cart = ref.read(cartProvider);
    if (cart.isEmpty) return;

    setState(() => _isCheckingOut = true);
    await Future.delayed(const Duration(milliseconds: 800));

    // Register order in userProfileProvider
    ref.read(userProfileProvider.notifier).addOrderFromCart(cart);
    // Clear cart
    ref.read(cartProvider.notifier).clearCart();

    setState(() => _isCheckingOut = false);
    if (mounted) {
      context.push('/checkout-success');
    }
  }

  @override
  Widget build(BuildContext context) {
    final cart = ref.watch(cartProvider);
    final theme = Theme.of(context);

    if (cart.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Mon Panier')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primary.withOpacity(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(Icons.shopping_bag_outlined, size: 64, color: theme.colorScheme.primary),
                ),
                const SizedBox(height: 20),
                const Text(
                  'Votre panier est vide',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Explorez notre catalogue et ajoutez vos coups de cœur !',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.grey),
                ),
                const SizedBox(height: 24),
                ElevatedButton.icon(
                  onPressed: () => context.go('/catalog'),
                  icon: const Icon(Icons.explore_rounded),
                  label: const Text('Explorer le catalogue'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: Text('Mon Panier (\${cart.totalQuantity})'),
        actions: [
          IconButton(
            tooltip: 'Vider le panier',
            icon: const Icon(Icons.delete_sweep_outlined),
            onPressed: () => ref.read(cartProvider.notifier).clearCart(),
          ),
        ],
      ),
      body: Column(
        children: [
          // Cart Items List
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: cart.items.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final item = cart.items[index];
                return Dismissible(
                  key: ValueKey('\${item.product.id}_\${item.selectedColor}'),
                  direction: DismissDirection.endToStart,
                  background: Container(
                    alignment: Alignment.centerRight,
                    padding: const EdgeInsets.only(right: 20),
                    decoration: BoxDecoration(
                      color: Colors.redAccent,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Icon(Icons.delete_outline_rounded, color: Colors.white),
                  ),
                  onDismissed: (_) {
                    ref.read(cartProvider.notifier).removeItem(
                          item.product.id,
                          selectedColor: item.selectedColor,
                        );
                  },
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: theme.cardColor,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: theme.dividerColor.withOpacity(0.08)),
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.network(
                            item.product.imageUrl,
                            width: 70,
                            height: 70,
                            fit: BoxFit.cover,
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                item.product.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                              ),
                              if (item.selectedColor != null)
                                Text(
                                  'Couleur : \${item.selectedColor}',
                                  style: TextStyle(fontSize: 11, color: Colors.grey.shade500),
                                ),
                              const SizedBox(height: 6),
                              Text(
                                '\$\${item.totalPrice.toStringAsFixed(2)}',
                                style: TextStyle(
                                  fontWeight: FontWeight.w900,
                                  color: theme.colorScheme.primary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Quantity stepper
                        Container(
                          decoration: BoxDecoration(
                            color: theme.scaffoldBackgroundColor,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Row(
                            children: [
                              IconButton(
                                iconSize: 16,
                                padding: EdgeInsets.zero,
                                constraints: const BoxConstraints(minWidth: 28, minHeight: 28),
                                icon: const Icon(Icons.remove_rounded),
                                onPressed: () {
                                  ref.read(cartProvider.notifier).updateQuantity(
                                        item.product.id,
                                        item.quantity - 1,
                                        selectedColor: item.selectedColor,
                                      );
                                },
                              ),
                              Text(
                                '\${item.quantity}',
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                              ),
                              IconButton(
                                iconSize: 16,
                                padding: EdgeInsets.zero,
                                constraints: const BoxConstraints(minWidth: 28, minHeight: 28),
                                icon: const Icon(Icons.add_rounded),
                                onPressed: () {
                                  ref.read(cartProvider.notifier).updateQuantity(
                                        item.product.id,
                                        item.quantity + 1,
                                        selectedColor: item.selectedColor,
                                      );
                                },
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),

          // Coupon & Checkout Summary Sheet
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: theme.cardColor,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.08),
                  blurRadius: 16,
                  offset: const Offset(0, -4),
                ),
              ],
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Coupon input
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _couponController,
                        decoration: InputDecoration(
                          hintText: 'Code promo (ex: SAVE20)',
                          hintStyle: const TextStyle(fontSize: 12),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          isDense: true,
                          filled: true,
                          fillColor: theme.scaffoldBackgroundColor,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide.none,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _handleApplyCoupon,
                      child: const Text('Appliquer'),
                    ),
                  ],
                ),
                if (cart.appliedCoupon != null) ...[
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Remise appliquée: \${cart.appliedCoupon}',
                        style: const TextStyle(color: Colors.green, fontSize: 12, fontWeight: FontWeight.bold),
                      ),
                      GestureDetector(
                        onTap: () => ref.read(cartProvider.notifier).removeCoupon(),
                        child: const Text('Retirer', style: TextStyle(color: Colors.redAccent, fontSize: 11)),
                      ),
                    ],
                  ),
                ],
                const Divider(height: 24),

                // Order breakdown
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Sous-total', style: TextStyle(color: Colors.grey, fontSize: 13)),
                    Text('\$\${cart.subtotal.toStringAsFixed(2)}', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
                if (cart.discountAmount > 0) ...[
                  const SizedBox(height: 4),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Remise Promo', style: TextStyle(color: Colors.green, fontSize: 13)),
                      Text('-\$\${cart.discountAmount.toStringAsFixed(2)}', style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ],
                const SizedBox(height: 4),
                const Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Livraison', style: TextStyle(color: Colors.grey, fontSize: 13)),
                    Text('Gratuite', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Total TTC', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                    Text(
                      '\$\${cart.total.toStringAsFixed(2)}',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Checkout Button
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: theme.colorScheme.primary,
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    onPressed: _isCheckingOut ? null : _handleCheckout,
                    child: _isCheckingOut
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                          )
                        : const Text(
                            'Valider la commande',
                            style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    name: 'catalog_screen.dart',
    path: 'lib/screens/catalog_screen.dart',
    category: 'screens',
    description: 'Écran Catalogue avec recherche, filtrage, tri, bascule grille/liste et AsyncValue',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/products_provider.dart';
import '../models/filter_state.dart';
import '../widgets/product_card.dart';
import '../widgets/async_value_widget.dart';

class CatalogScreen extends ConsumerStatefulWidget {
  const CatalogScreen({super.key});

  @override
  ConsumerState<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends ConsumerState<CatalogScreen> {
  final TextEditingController _searchController = TextEditingController();
  bool _isGridView = true;

  final List<String> categories = ['All', 'Audio', 'Electronics', 'Fashion', 'Accessories', 'Home'];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _showFilterModal() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Theme.of(context).cardColor,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) {
        return Consumer(
          builder: (context, ref, child) {
            final filter = ref.watch(filterStateProvider);
            return Padding(
              padding: EdgeInsets.only(
                top: 20,
                left: 20,
                right: 20,
                bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Filtres & Tri', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      TextButton(
                        onPressed: () => ref.read(filterStateProvider.notifier).resetFilters(),
                        child: const Text('Réinitialiser'),
                      ),
                    ],
                  ),
                  const Divider(),
                  const SizedBox(height: 8),
                  const Text('Trier par', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  Wrap(
                    spacing: 8,
                    children: [
                      ChoiceChip(
                        label: const Text('Popularité'),
                        selected: filter.sortBy == SortOption.popularity,
                        onSelected: (_) => ref.read(filterStateProvider.notifier).setSortOption(SortOption.popularity),
                      ),
                      ChoiceChip(
                        label: const Text('Prix croissant'),
                        selected: filter.sortBy == SortOption.priceAsc,
                        onSelected: (_) => ref.read(filterStateProvider.notifier).setSortOption(SortOption.priceAsc),
                      ),
                      ChoiceChip(
                        label: const Text('Prix décroissant'),
                        selected: filter.sortBy == SortOption.priceDesc,
                        onSelected: (_) => ref.read(filterStateProvider.notifier).setSortOption(SortOption.priceDesc),
                      ),
                      ChoiceChip(
                        label: const Text('Meilleures notes'),
                        selected: filter.sortBy == SortOption.rating,
                        onSelected: (_) => ref.read(filterStateProvider.notifier).setSortOption(SortOption.rating),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text('Prix max: \$\${filter.maxPrice.round()}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  Slider(
                    value: filter.maxPrice,
                    min: 100,
                    max: 2000,
                    divisions: 19,
                    label: '\$\${filter.maxPrice.round()}',
                    onChanged: (val) => ref.read(filterStateProvider.notifier).setPriceRange(filter.minPrice, val),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () => Navigator.pop(context),
                      child: const Text('Appliquer les filtres'),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final filteredProductsAsync = ref.watch(filteredProductsProvider);
    final filterState = ref.watch(filterStateProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Catalogue Produits', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: Icon(_isGridView ? Icons.view_list_rounded : Icons.grid_view_rounded),
            onPressed: () => setState(() => _isGridView = !_isGridView),
          ),
          IconButton(
            icon: Stack(
              children: [
                const Icon(Icons.tune_rounded),
                if (filterState.hasActiveFilters)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: Colors.redAccent,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: _showFilterModal,
          ),
        ],
      ),
      body: Column(
        children: [
          // Search Bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: TextField(
              controller: _searchController,
              onChanged: (val) => ref.read(filterStateProvider.notifier).setSearchQuery(val),
              decoration: InputDecoration(
                hintText: 'Rechercher un produit, marque ou catégorie...',
                prefixIcon: const Icon(Icons.search_rounded, size: 20),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 18),
                        onPressed: () {
                          _searchController.clear();
                          ref.read(filterStateProvider.notifier).setSearchQuery('');
                        },
                      )
                    : null,
                filled: true,
                fillColor: theme.cardColor,
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
          ),

          // Categories Horizontal Chips
          SizedBox(
            height: 42,
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              scrollDirection: Axis.horizontal,
              itemCount: categories.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final cat = categories[index];
                final isSelected = filterState.selectedCategory == cat;
                return ChoiceChip(
                  label: Text(cat),
                  selected: isSelected,
                  onSelected: (_) => ref.read(filterStateProvider.notifier).setCategory(cat),
                );
              },
            ),
          ),
          const SizedBox(height: 8),

          // Main Product List / Grid using AsyncValueWidget
          Expanded(
            child: AsyncValueWidget(
              value: filteredProductsAsync,
              onRetry: () => ref.refresh(productsFutureProvider),
              data: (products) {
                if (products.isEmpty) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(32),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.search_off_rounded, size: 64, color: Colors.grey.shade600),
                          const SizedBox(height: 16),
                          const Text(
                            'Aucun produit trouvé',
                            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'Essayez de modifier votre recherche ou vos filtres.',
                            textAlign: TextAlign.center,
                            style: TextStyle(color: Colors.grey),
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: () {
                              _searchController.clear();
                              ref.read(filterStateProvider.notifier).resetFilters();
                            },
                            child: const Text('Réinitialiser les filtres'),
                          ),
                        ],
                      ),
                    ),
                  );
                }

                return _isGridView
                    ? GridView.builder(
                        padding: const EdgeInsets.all(16),
                        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          childAspectRatio: 0.64,
                          crossAxisSpacing: 14,
                          mainAxisSpacing: 14,
                        ),
                        itemCount: products.length,
                        itemBuilder: (context, index) => ProductCard(product: products[index]),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: products.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (context, index) => ProductCard(product: products[index]),
                      );
              },
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    name: 'home_screen.dart',
    path: 'lib/screens/home_screen.dart',
    category: 'screens',
    description: 'Écran d\'Accueil avec carrousel tendance, ventes flash, catégories et gestion AsyncValue',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/products_provider.dart';
import '../providers/cart_provider.dart';
import '../widgets/product_card.dart';
import '../widgets/async_value_widget.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final featuredProductsAsync = ref.watch(featuredProductsProvider);
    final flashSaleProductsAsync = ref.watch(flashSaleProductsProvider);
    final cartCount = ref.watch(cartCountProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: theme.colorScheme.primary,
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(Icons.shopping_bag_rounded, color: Colors.white, size: 18),
            ),
            const SizedBox(width: 8),
            const Text('ShopVerse', style: TextStyle(fontWeight: FontWeight.w900)),
          ],
        ),
        actions: [
          IconButton(
            icon: Stack(
              children: [
                const Icon(Icons.shopping_cart_outlined),
                if (cartCount > 0)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: const BoxDecoration(
                        color: Color(0xFFF43F5E),
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        '$cartCount',
                        style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: () => context.push('/cart'),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async => ref.refresh(productsFutureProvider),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero Banner
              Container(
                margin: const EdgeInsets.all(16),
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF6366F1), Color(0xFF4338CA)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF6366F1).withOpacity(0.3),
                      blurRadius: 16,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'OFFRE EXCLUSIVE RIVERPOD',
                              style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                            ),
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'Jusqu\'à -20% sur l\'Audio & High-Tech',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                              height: 1.2,
                            ),
                          ),
                          const SizedBox(height: 12),
                          ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.white,
                              foregroundColor: const Color(0xFF4338CA),
                              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                            ),
                            onPressed: () => context.go('/catalog'),
                            child: const Text('Profiter de l\'offre', style: TextStyle(fontWeight: FontWeight.bold)),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    const Icon(Icons.headphones_rounded, size: 70, color: Colors.white70),
                  ],
                ),
              ),

              // Section: Flash Sales
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.bolt_rounded, color: Colors.amber, size: 22),
                        SizedBox(width: 4),
                        Text('Ventes Flash', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    TextButton(
                      onPressed: () => context.go('/catalog'),
                      child: const Text('Voir tout'),
                    ),
                  ],
                ),
              ),
              SizedBox(
                height: 270,
                child: AsyncValueWidget(
                  value: flashSaleProductsAsync,
                  data: (products) => ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    scrollDirection: Axis.horizontal,
                    itemCount: products.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 14),
                    itemBuilder: (context, index) => SizedBox(
                      width: 170,
                      child: ProductCard(product: products[index]),
                    ),
                  ),
                ),
              ),

              const SizedBox(height: 20),

              // Section: Featured Products
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Sélection Tendance', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    TextButton(
                      onPressed: () => context.go('/catalog'),
                      child: const Text('Explorer'),
                    ),
                  ],
                ),
              ),
              AsyncValueWidget(
                value: featuredProductsAsync,
                data: (products) => GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 0.64,
                    crossAxisSpacing: 14,
                    mainAxisSpacing: 14,
                  ),
                  itemCount: products.length,
                  itemBuilder: (context, index) => ProductCard(product: products[index]),
                ),
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'product_detail_screen.dart',
    path: 'lib/screens/product_detail_screen.dart',
    category: 'screens',
    description: 'Écran Détail avec galerie, sélecteur de couleurs, spécifications, avis et ajout au panier animé',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/products_provider.dart';
import '../providers/cart_provider.dart';
import '../providers/favorites_provider.dart';
import '../models/product.dart';

class ProductDetailScreen extends ConsumerStatefulWidget {
  final String productId;

  const ProductDetailScreen({super.key, required this.productId});

  @override
  ConsumerState<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends ConsumerState<ProductDetailScreen> {
  int _selectedColorIndex = 0;
  int _quantity = 1;

  @override
  Widget build(BuildContext context) {
    final productsAsync = ref.watch(productsFutureProvider);
    final isFavorite = ref.watch(favoritesProvider).contains(widget.productId);
    final theme = Theme.of(context);

    return Scaffold(
      body: productsAsync.when(
        data: (products) {
          final product = products.firstWhere(
            (p) => p.id == widget.productId,
            orElse: () => throw Exception('Produit non trouvé'),
          );

          final selectedColorName = product.colors.isNotEmpty
              ? product.colors[_selectedColorIndex].name
              : null;

          return CustomScrollView(
            slivers: [
              // Sliver App Bar with Big Image & Hero
              SliverAppBar(
                expandedHeight: 340,
                pinned: true,
                actions: [
                  IconButton(
                    icon: Icon(
                      isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                      color: isFavorite ? const Color(0xFFF43F5E) : Colors.white,
                    ),
                    onPressed: () => ref.read(favoritesProvider.notifier).toggleFavorite(product.id),
                  ),
                ],
                flexibleSpace: FlexibleSpaceBar(
                  background: Hero(
                    tag: 'product-img-\${product.id}',
                    child: Image.network(
                      product.imageUrl,
                      fit: BoxFit.cover,
                    ),
                  ),
                ),
              ),

              // Product Info & Specs
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Category & Stock Status
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            product.category.toUpperCase(),
                            style: TextStyle(
                              color: theme.colorScheme.primary,
                              fontWeight: FontWeight.bold,
                              fontSize: 12,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: product.inStock ? Colors.green.withOpacity(0.15) : Colors.red.withOpacity(0.15),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              product.inStock ? 'En Stock (\${product.stock})' : 'Rupture',
                              style: TextStyle(
                                color: product.inStock ? Colors.green : Colors.red,
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),

                      Text(
                        product.title,
                        style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        product.subtitle,
                        style: TextStyle(color: Colors.grey.shade500, fontSize: 13),
                      ),
                      const SizedBox(height: 12),

                      // Price & Rating
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                '\$\${product.price.toStringAsFixed(2)}',
                                style: TextStyle(
                                  fontSize: 24,
                                  fontWeight: FontWeight.w900,
                                  color: theme.colorScheme.primary,
                                ),
                              ),
                              if (product.originalPrice != null) ...[
                                const SizedBox(width: 8),
                                Text(
                                  '\$\${product.originalPrice!.toStringAsFixed(2)}',
                                  style: TextStyle(
                                    fontSize: 14,
                                    decoration: TextDecoration.lineThrough,
                                    color: Colors.grey.shade500,
                                  ),
                                ),
                              ],
                            ],
                          ),
                          Row(
                            children: [
                              const Icon(Icons.star_rounded, color: Colors.amber, size: 20),
                              const SizedBox(width: 4),
                              Text(
                                '\${product.rating} (\${product.reviewCount} avis)',
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                              ),
                            ],
                          ),
                        ],
                      ),

                      const Divider(height: 32),

                      // Color Variant Selector
                      if (product.colors.isNotEmpty) ...[
                        const Text('Couleurs disponibles', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                        const SizedBox(height: 10),
                        Row(
                          children: List.generate(product.colors.length, (idx) {
                            final c = product.colors[idx];
                            final isSelected = _selectedColorIndex == idx;
                            return GestureDetector(
                              onTap: () => setState(() => _selectedColorIndex = idx),
                              child: Container(
                                margin: const EdgeInsets.only(right: 12),
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                decoration: BoxDecoration(
                                  color: isSelected ? theme.colorScheme.primary.withOpacity(0.15) : theme.cardColor,
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(
                                    color: isSelected ? theme.colorScheme.primary : theme.dividerColor.withOpacity(0.1),
                                    width: isSelected ? 2 : 1,
                                  ),
                                ),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 14,
                                      height: 14,
                                      decoration: BoxDecoration(
                                        color: Color(int.parse(c.hex.replaceAll('#', '0xFF'))),
                                        shape: BoxShape.circle,
                                      ),
                                    ),
                                    const SizedBox(width: 6),
                                    Text(
                                      c.name,
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          }),
                        ),
                        const SizedBox(height: 24),
                      ],

                      // Description
                      const Text('Description', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      const SizedBox(height: 8),
                      Text(
                        product.description,
                        style: TextStyle(color: Colors.grey.shade400, fontSize: 13, height: 1.5),
                      ),
                      const SizedBox(height: 24),

                      // Technical Specifications
                      if (product.specs.isNotEmpty) ...[
                        const Text('Caractéristiques techniques', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                        const SizedBox(height: 10),
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: theme.cardColor,
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Column(
                            children: product.specs.entries.map((entry) {
                              return Padding(
                                padding: const EdgeInsets.symmetric(vertical: 4),
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(entry.key, style: TextStyle(fontSize: 12, color: Colors.grey.shade400)),
                                    Text(entry.value, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                                  ],
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                      ],

                      const SizedBox(height: 100), // Spacing for sticky bottom bar
                    ],
                  ),
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator.adaptive()),
        error: (e, _) => Center(child: Text('Erreur: $e')),
      ),
      bottomSheet: productsAsync.whenOrNull(
        data: (products) {
          final product = products.firstWhere((p) => p.id == widget.productId);
          return Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: theme.cardColor,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
              boxShadow: [
                BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 10, offset: const Offset(0, -4)),
              ],
            ),
            child: Row(
              children: [
                // Quantity Selector
                Container(
                  decoration: BoxDecoration(
                    color: theme.scaffoldBackgroundColor,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove, size: 16),
                        onPressed: () {
                          if (_quantity > 1) setState(() => _quantity--);
                        },
                      ),
                      Text('$_quantity', style: const TextStyle(fontWeight: FontWeight.bold)),
                      IconButton(
                        icon: const Icon(Icons.add, size: 16),
                        onPressed: () {
                          if (_quantity < product.stock) setState(() => _quantity++);
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),

                // Add to Cart Button
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: theme.colorScheme.primary,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    onPressed: () {
                      final selectedColor = product.colors.isNotEmpty
                          ? product.colors[_selectedColorIndex].name
                          : null;
                      ref.read(cartProvider.notifier).addItem(
                            product,
                            quantity: _quantity,
                            selectedColor: selectedColor,
                          );
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('$_quantity x \${product.title} ajouté au panier !'),
                          action: SnackBarAction(label: 'Voir Panier', onPressed: () => context.push('/cart')),
                        ),
                      );
                    },
                    icon: const Icon(Icons.add_shopping_cart_rounded),
                    label: const Text('Ajouter au panier', style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
`
  },
  {
    name: 'favorites_screen.dart',
    path: 'lib/screens/favorites_screen.dart',
    category: 'screens',
    description: 'Écran des Favoris persistant avec suppression et transfert rapide vers le panier',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/favorites_provider.dart';
import '../providers/cart_provider.dart';
import '../widgets/product_card.dart';
import '../widgets/async_value_widget.dart';

class FavoritesScreen extends ConsumerWidget {
  const FavoritesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final favoritesAsync = ref.watch(favoriteProductsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Mes Favoris', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            tooltip: 'Tout vider',
            icon: const Icon(Icons.delete_outline_rounded),
            onPressed: () => ref.read(favoritesProvider.notifier).clearAll(),
          ),
        ],
      ),
      body: AsyncValueWidget(
        value: favoritesAsync,
        data: (favoriteProducts) {
          if (favoriteProducts.isEmpty) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF43F5E).withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.favorite_border_rounded, size: 64, color: Color(0xFFF43F5E)),
                    ),
                    const SizedBox(height: 20),
                    const Text(
                      'Aucun favori enregistré',
                      style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Enregistrez vos articles préférés pour les retrouver à tout moment.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey),
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: () => context.go('/catalog'),
                      child: const Text('Découvrir des articles'),
                    ),
                  ],
                ),
              ),
            );
          }

          return Column(
            children: [
              // Quick action: Move all to cart
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '\${favoriteProducts.length} articles sauvegardés',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                    ),
                    TextButton.icon(
                      icon: const Icon(Icons.add_shopping_cart_rounded, size: 16),
                      label: const Text('Tout ajouter au panier'),
                      onPressed: () {
                        for (final p in favoriteProducts) {
                          ref.read(cartProvider.notifier).addItem(p);
                        }
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Tous les favoris ont été ajoutés au panier !')),
                        );
                      },
                    ),
                  ],
                ),
              ),

              Expanded(
                child: GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 0.64,
                    crossAxisSpacing: 14,
                    mainAxisSpacing: 14,
                  ),
                  itemCount: favoriteProducts.length,
                  itemBuilder: (context, index) => ProductCard(product: favoriteProducts[index]),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
`
  },
  {
    name: 'profile_screen.dart',
    path: 'lib/screens/profile_screen.dart',
    category: 'screens',
    description: 'Écran Profil avec historique de commandes, points récompenses, adresses et bascule Thème',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/user_profile_provider.dart';
import '../providers/theme_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(userProfileProvider);
    final themeMode = ref.watch(themeModeProvider);
    final theme = Theme.of(context);
    final isDark = themeMode == ThemeMode.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Mon Profil', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: Icon(isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded),
            onPressed: () => ref.read(themeModeProvider.notifier).toggleTheme(),
            tooltip: 'Basculer le thème',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // User Header Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: theme.cardColor,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: theme.dividerColor.withOpacity(0.08)),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 34,
                    backgroundImage: NetworkImage(user.avatarUrl),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          user.name,
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                        Text(
                          user.email,
                          style: TextStyle(fontSize: 12, color: Colors.grey.shade400),
                        ),
                        const SizedBox(height: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: Colors.amber.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            '👑 \${user.memberTier} • \${user.rewardPoints} Pts',
                            style: const TextStyle(color: Colors.amber, fontSize: 10, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Order History Section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Historique des Commandes', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                Text('\${user.orders.length} commandes', style: TextStyle(color: Colors.grey.shade400, fontSize: 12)),
              ],
            ),
            const SizedBox(height: 10),

            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: user.orders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final order = user.orders[index];
                return Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: theme.cardColor,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(order.id, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: order.status == 'Delivered'
                                  ? Colors.green.withOpacity(0.15)
                                  : Colors.blue.withOpacity(0.15),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              order.status,
                              style: TextStyle(
                                color: order.status == 'Delivered' ? Colors.green : Colors.blue,
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(order.date, style: TextStyle(color: Colors.grey.shade500, fontSize: 11)),
                      const Divider(height: 16),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('\${order.itemsCount} article(s)', style: const TextStyle(fontSize: 12)),
                          Text(
                            '\$\${order.total.toStringAsFixed(2)}',
                            style: TextStyle(
                              fontWeight: FontWeight.w900,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),

            const SizedBox(height: 20),

            // Saved Addresses
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Adresses Enregistrées', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                TextButton(onPressed: () {}, child: const Text('+ Ajouter')),
              ],
            ),
            ...user.addresses.map(
              (addr) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: theme.cardColor,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.location_on_outlined, size: 20, color: Colors.indigoAccent),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(addr.label, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                          Text('\${addr.street}, \${addr.city}', style: TextStyle(color: Colors.grey.shade400, fontSize: 11)),
                        ],
                      ),
                    ),
                    if (addr.isDefault)
                      const Icon(Icons.check_circle, color: Colors.green, size: 16),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'main_shell_screen.dart',
    path: 'lib/screens/main_shell_screen.dart',
    category: 'screens',
    description: 'Scaffold principal avec navigation adaptative (NavigationBar Mobile & NavigationRail Tablette)',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/cart_provider.dart';
import '../providers/favorites_provider.dart';

class MainShellScreen extends ConsumerWidget {
  final StatefulNavigationShell navigationShell;

  const MainShellScreen({
    super.key,
    required this.navigationShell,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cartCount = ref.watch(cartCountProvider);
    final favCount = ref.watch(favoritesProvider).length;
    final isTabletOrDesktop = MediaQuery.of(context).size.width >= 700;

    if (isTabletOrDesktop) {
      return Scaffold(
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: navigationShell.currentIndex,
              onDestinationSelected: (index) => navigationShell.goBranch(index),
              labelType: NavigationRailLabelType.all,
              leading: const Padding(
                padding: EdgeInsets.symmetric(vertical: 12),
                child: Icon(Icons.shopping_bag_rounded, color: Color(0xFF6366F1), size: 28),
              ),
              destinations: [
                const NavigationRailDestination(
                  icon: Icon(Icons.home_outlined),
                  selectedIcon: Icon(Icons.home_rounded),
                  label: Text('Accueil'),
                ),
                const NavigationRailDestination(
                  icon: Icon(Icons.explore_outlined),
                  selectedIcon: Icon(Icons.explore_rounded),
                  label: Text('Catalogue'),
                ),
                NavigationRailDestination(
                  icon: Badge(
                    isLabelVisible: cartCount > 0,
                    label: Text('$cartCount'),
                    child: const Icon(Icons.shopping_cart_outlined),
                  ),
                  selectedIcon: Badge(
                    isLabelVisible: cartCount > 0,
                    label: Text('$cartCount'),
                    child: const Icon(Icons.shopping_cart_rounded),
                  ),
                  label: const Text('Panier'),
                ),
                NavigationRailDestination(
                  icon: Badge(
                    isLabelVisible: favCount > 0,
                    label: Text('$favCount'),
                    child: const Icon(Icons.favorite_border_rounded),
                  ),
                  selectedIcon: Badge(
                    isLabelVisible: favCount > 0,
                    label: Text('$favCount'),
                    child: const Icon(Icons.favorite_rounded),
                  ),
                  label: const Text('Favoris'),
                ),
                const NavigationRailDestination(
                  icon: Icon(Icons.person_outline_rounded),
                  selectedIcon: Icon(Icons.person_rounded),
                  label: Text('Profil'),
                ),
              ],
            ),
            const VerticalDivider(thickness: 1, width: 1),
            Expanded(child: navigationShell),
          ],
        ),
      );
    }

    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) => navigationShell.goBranch(index),
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded),
            label: 'Accueil',
          ),
          const NavigationDestination(
            icon: Icon(Icons.explore_outlined),
            selectedIcon: Icon(Icons.explore_rounded),
            label: 'Catalogue',
          ),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: cartCount > 0,
              label: Text('$cartCount'),
              child: const Icon(Icons.shopping_cart_outlined),
            ),
            selectedIcon: Badge(
              isLabelVisible: cartCount > 0,
              label: Text('$cartCount'),
              child: const Icon(Icons.shopping_cart_rounded),
            ),
            label: 'Panier',
          ),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: favCount > 0,
              label: Text('$favCount'),
              child: const Icon(Icons.favorite_border_rounded),
            ),
            selectedIcon: Badge(
              isLabelVisible: favCount > 0,
              label: Text('$favCount'),
              child: const Icon(Icons.favorite_rounded),
            ),
            label: 'Favoris',
          ),
          const NavigationDestination(
            icon: Icon(Icons.person_outline_rounded),
            selectedIcon: Icon(Icons.person_rounded),
            label: 'Profil',
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    name: 'checkout_success_screen.dart',
    path: 'lib/screens/checkout_success_screen.dart',
    category: 'screens',
    description: 'Écran de confirmation de commande avec animation de succès et détails récapitulatifs',
    code: `import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class CheckoutSuccessScreen extends StatelessWidget {
  const CheckoutSuccessScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(24),
                decoration: const BoxDecoration(
                  color: Color(0xFF10B981),
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.check_rounded, size: 64, color: Colors.white),
              ),
              const SizedBox(height: 24),
              const Text(
                'Commande Confirmée !',
                style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text(
                'Merci pour votre achat sur ShopVerse. Vous recevrez un email avec le numéro de suivi de livraison.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey),
              ),
              const SizedBox(height: 32),
              ElevatedButton.icon(
                onPressed: () => context.go('/'),
                icon: const Icon(Icons.shopping_bag_outlined),
                label: const Text('Continuer mes achats'),
              ),
              const SizedBox(height: 12),
              OutlinedButton(
                onPressed: () => context.go('/profile'),
                child: const Text('Voir mes commandes'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
`
  },
  {
    name: 'mock_products.dart',
    path: 'lib/data/mock_products.dart',
    category: 'models',
    description: 'Jeu de données initial pour les produits e-commerce haute résolution',
    code: `import '../models/product.dart';

final List<Product> MOCK_PRODUCTS_DATA = [
  Product(
    id: 'prod-1',
    title: 'Sony WH-1000XM5 Wireless ANC',
    subtitle: 'Casque à réduction de bruit active haute résolution',
    description: 'Le casque sans fil Sony WH-1000XM5 réinvente l\'écoute sans distraction grâce à ses deux processeurs contrôlant 8 microphones pour une réduction du bruit exceptionnelle.',
    price: 349.99,
    originalPrice: 399.99,
    rating: 4.9,
    reviewCount: 428,
    category: 'Audio',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
    ],
    isFeatured: true,
    isFlashSale: true,
    stock: 18,
    colors: [
      ProductColor(name: 'Noir Minéral', hex: '#1C1C1E'),
      ProductColor(name: 'Argent Platine', hex: '#E5E5EA'),
    ],
    tags: ['Best Seller', 'ANC', 'Hi-Res Audio'],
    specs: {
      'Autonomie': '30 heures',
      'Poids': '250 g',
      'Connexion': 'Bluetooth 5.2',
    },
  ),
  Product(
    id: 'prod-2',
    title: 'Apple Watch Ultra 2 Titanium 49mm',
    subtitle: 'Montre connectée sportive GPS + Cellular',
    description: 'Conçue pour les athlètes de l\'extrême et les explorateurs. Boîtier en titane robuste de 49 mm et écran Retina 3000 nits.',
    price: 799.00,
    originalPrice: 899.00,
    rating: 4.8,
    reviewCount: 310,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    additionalImages: [],
    isFeatured: true,
    isFlashSale: false,
    stock: 12,
    colors: [
      ProductColor(name: 'Titane Naturel', hex: '#D1D5DB'),
      ProductColor(name: 'Boucle Orange', hex: '#EA580C'),
    ],
    tags: ['GPS Double Fréquence', 'Étanche 100m'],
    specs: {
      'Taille': '49 mm Titane',
      'Écran': 'OLED 3000 nits',
    },
  ),
  Product(
    id: 'prod-3',
    title: 'Nike Air Max Pulse Roam',
    subtitle: 'Baskets Urbaines Amorti Max Air',
    description: 'Inspirée de la scène musicale underground, la Nike Air Max Pulse Roam allie durabilité robuste et confort urbain.',
    price: 159.99,
    originalPrice: 179.99,
    rating: 4.7,
    reviewCount: 185,
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    additionalImages: [],
    isFeatured: false,
    isFlashSale: true,
    stock: 24,
    colors: [
      ProductColor(name: 'Rouge Crimson', hex: '#DC2626'),
      ProductColor(name: 'Noir Phantom', hex: '#18181B'),
    ],
    tags: ['Air Max', 'Streetwear'],
    specs: {
      'Semelle': 'Mousse avec unité Air',
      'Usage': 'Lifestyle / Ville',
    },
  ),
  Product(
    id: 'prod-4',
    title: 'Fujifilm X-T5 Mirrorless Camera',
    subtitle: 'Appareil photo hybride 40.2 MP 4K/60p',
    description: 'Capteur X-Trans CMOS 5 HR de 40,2 mégapixels et stabilisation d\'image 5 axes.',
    price: 1699.00,
    originalPrice: 1899.00,
    rating: 4.95,
    reviewCount: 94,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    additionalImages: [],
    isFeatured: true,
    isFlashSale: false,
    stock: 5,
    colors: [
      ProductColor(name: 'Noir Classique', hex: '#09090B'),
      ProductColor(name: 'Argent Rétro', hex: '#CBD5E1'),
    ],
    tags: ['40.2 MP', 'Stabilisé 5 Axes'],
    specs: {
      'Capteur': 'APS-C X-Trans',
      'Vidéo': '6.2K/30p & 4K/60p',
    },
  ),
  Product(
    id: 'prod-5',
    title: 'Sac à Dos Bellroy Transit 28L',
    subtitle: 'Sac d\'ordinateur étanche et compartiment voyage',
    description: 'Fabriqué à partir de tissu recyclé résistant aux intempéries avec compartiment pour ordinateur portable 16 pouces.',
    price: 239.00,
    originalPrice: 269.00,
    rating: 4.85,
    reviewCount: 142,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    additionalImages: [],
    isFeatured: false,
    isFlashSale: false,
    stock: 30,
    colors: [
      ProductColor(name: 'Noir Ébène', hex: '#27272A'),
      ProductColor(name: 'Bleu Marine', hex: '#1E3A8A'),
    ],
    tags: ['Tissu Recyclé', 'Laptop 16"'],
    specs: {
      'Capacité': '28 Litres',
      'Garantie': '3 ans',
    },
  ),
  Product(
    id: 'prod-6',
    title: 'Cafetière De\'Longhi Dedica 15 Bars',
    subtitle: 'Machine à expresso compacte en inox',
    description: 'Une largeur de seulement 15 cm pour préparer de véritables expressos italiens et cappuccinos crémeux.',
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.6,
    reviewCount: 512,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
    additionalImages: [],
    isFeatured: true,
    isFlashSale: true,
    stock: 15,
    colors: [
      ProductColor(name: 'Inox Brossé', hex: '#94A3B8'),
      ProductColor(name: 'Noir Mat', hex: '#18181B'),
    ],
    tags: ['15 Bars', 'Thermoblock'],
    specs: {
      'Pression': '15 Bars',
      'Puissance': '1300 W',
    },
  ),
];
`
  }
];
