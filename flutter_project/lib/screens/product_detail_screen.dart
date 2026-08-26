import 'package:flutter/material.dart';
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

class _ProductDetailScreenState extends ConsumerState<ProductDetailScreen> with SingleTickerProviderStateMixin {
  int _selectedColorIndex = 0;
  int _quantity = 1;
  late AnimationController _animController;
  late Animation<double> _scaleAnim;
  bool _justAdded = false;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(duration: const Duration(milliseconds: 350), vsync: this);
    _scaleAnim = Tween<double>(begin: 1.0, end: 1.15).animate(CurvedAnimation(parent: _animController, curve: Curves.elasticOut));
  }

  @override
  void dispose() {
    _animController.dispose();
    super.dispose();
  }

  Future<void> _handleAddToCart(Product product) async {
    final selectedColor = product.colors.isNotEmpty ? product.colors[_selectedColorIndex].name : null;
    ref.read(cartProvider.notifier).addItem(product, quantity: _quantity, selectedColor: selectedColor);
    setState(() => _justAdded = true);
    await _animController.forward();
    await _animController.reverse();
    await Future.delayed(const Duration(milliseconds: 600));
    if (mounted) setState(() => _justAdded = false);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('$_quantity x ${product.title} ajoute au panier !'),
          behavior: SnackBarBehavior.floating,
          action: SnackBarAction(label: 'Voir Panier', onPressed: () => context.push('/cart')),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final productsAsync = ref.watch(productsFutureProvider);
    final isFavorite = ref.watch(favoritesProvider).contains(widget.productId);
    final theme = Theme.of(context);
    return Scaffold(
      body: productsAsync.when(
        data: (products) {
          final product = products.firstWhere((p) => p.id == widget.productId, orElse: () => throw Exception('Produit non trouve'));
          return CustomScrollView(
            slivers: [
              SliverAppBar(
                expandedHeight: 340, pinned: true,
                leading: IconButton(icon: Container(padding: const EdgeInsets.all(6), decoration: const BoxDecoration(color: Colors.black54, shape: BoxShape.circle), child: const Icon(Icons.arrow_back_rounded, color: Colors.white)), onPressed: () => context.pop()),
                actions: [
                  IconButton(
                    icon: AnimatedScale(duration: const Duration(milliseconds: 200), scale: isFavorite ? 1.2 : 1.0, child: Icon(isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded, color: isFavorite ? const Color(0xFFF43F5E) : Colors.white)),
                    onPressed: () => ref.read(favoritesProvider.notifier).toggleFavorite(product.id),
                  ),
                  const SizedBox(width: 8),
                ],
                flexibleSpace: FlexibleSpaceBar(background: Hero(tag: 'product-img-${product.id}', child: Image.network(product.imageUrl, fit: BoxFit.cover))),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                      Text(product.category.toUpperCase(), style: TextStyle(color: theme.colorScheme.primary, fontWeight: FontWeight.bold, fontSize: 12)),
                      Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4), decoration: BoxDecoration(color: product.inStock ? Colors.green.withOpacity(0.15) : Colors.red.withOpacity(0.15), borderRadius: BorderRadius.circular(8)), child: Text(product.inStock ? 'En Stock (${product.stock})' : 'Rupture', style: TextStyle(color: product.inStock ? Colors.green : Colors.red, fontSize: 11, fontWeight: FontWeight.bold))),
                    ]),
                    const SizedBox(height: 8),
                    Text(product.title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 6),
                    Text(product.subtitle, style: TextStyle(color: Colors.grey.shade500, fontSize: 13)),
                    const SizedBox(height: 12),
                    Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                      Row(crossAxisAlignment: CrossAxisAlignment.end, children: [Text('\$${product.price.toStringAsFixed(2)}', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: theme.colorScheme.primary)), if (product.originalPrice != null) ...[const SizedBox(width: 8), Text('\$${product.originalPrice!.toStringAsFixed(2)}', style: TextStyle(fontSize: 14, decoration: TextDecoration.lineThrough, color: Colors.grey.shade500))]]),
                      Row(children: [const Icon(Icons.star_rounded, color: Colors.amber, size: 20), const SizedBox(width: 4), Text('${product.rating} (${product.reviewCount} avis)', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13))]),
                    ]),
                    const Divider(height: 32),
                    if (product.colors.isNotEmpty) ...[
                      const Text('Couleurs disponibles', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      const SizedBox(height: 10),
                      Row(children: List.generate(product.colors.length, (idx) {
                        final c = product.colors[idx];
                        final isSelected = _selectedColorIndex == idx;
                        return GestureDetector(onTap: () => setState(() => _selectedColorIndex = idx), child: Container(margin: const EdgeInsets.only(right: 12), padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8), decoration: BoxDecoration(color: isSelected ? theme.colorScheme.primary.withOpacity(0.15) : theme.cardColor, borderRadius: BorderRadius.circular(10), border: Border.all(color: isSelected ? theme.colorScheme.primary : theme.dividerColor.withOpacity(0.1), width: isSelected ? 2 : 1)), child: Row(children: [Container(width: 14, height: 14, decoration: BoxDecoration(color: Color(int.parse(c.hex.replaceAll('#', '0xFF'))), shape: BoxShape.circle)), const SizedBox(width: 6), Text(c.name, style: TextStyle(fontSize: 12, fontWeight: isSelected ? FontWeight.bold : FontWeight.normal))])));
                      })),
                      const SizedBox(height: 24),
                    ],
                    const Text('Description', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    const SizedBox(height: 8),
                    Text(product.description, style: TextStyle(color: Colors.grey.shade400, fontSize: 13, height: 1.5)),
                    const SizedBox(height: 24),
                    if (product.specs.isNotEmpty) ...[
                      const Text('Caracteristiques techniques', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                      const SizedBox(height: 10),
                      Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: theme.cardColor, borderRadius: BorderRadius.circular(16)), child: Column(children: product.specs.entries.map((entry) => Padding(padding: const EdgeInsets.symmetric(vertical: 4), child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [Text(entry.key, style: TextStyle(fontSize: 12, color: Colors.grey.shade400)), Text(entry.value, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold))]))).toList())),
                    ],
                    const SizedBox(height: 100),
                  ]),
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator.adaptive()),
        error: (e, _) => Center(child: Padding(padding: const EdgeInsets.all(24), child: Column(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.error_outline_rounded, size: 48, color: Colors.redAccent), const SizedBox(height: 12), Text('Erreur: $e', textAlign: TextAlign.center), const SizedBox(height: 16), ElevatedButton.icon(onPressed: () => ref.refresh(productsFutureProvider), icon: const Icon(Icons.refresh_rounded), label: const Text('Reessayer'))]))),
      ),
      bottomSheet: productsAsync.whenOrNull(data: (products) {
        final product = products.firstWhere((p) => p.id == widget.productId);
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: theme.cardColor, borderRadius: const BorderRadius.vertical(top: Radius.circular(20)), boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 10, offset: const Offset(0, -4))]),
          child: Row(children: [
            Container(decoration: BoxDecoration(color: theme.scaffoldBackgroundColor, borderRadius: BorderRadius.circular(12)), child: Row(children: [IconButton(icon: const Icon(Icons.remove, size: 16), onPressed: () { if (_quantity > 1) setState(() => _quantity--); }), Text('$_quantity', style: const TextStyle(fontWeight: FontWeight.bold)), IconButton(icon: const Icon(Icons.add, size: 16), onPressed: () { if (_quantity < product.stock) setState(() => _quantity++); })])),
            const SizedBox(width: 12),
            Expanded(child: ScaleTransition(scale: _scaleAnim, child: ElevatedButton.icon(style: ElevatedButton.styleFrom(backgroundColor: _justAdded ? Colors.green : theme.colorScheme.primary, foregroundColor: Colors.white, padding: const EdgeInsets.symmetric(vertical: 14), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))), onPressed: () => _handleAddToCart(product), icon: AnimatedSwitcher(duration: const Duration(milliseconds: 200), child: Icon(_justAdded ? Icons.check_rounded : Icons.add_shopping_cart_rounded, key: ValueKey(_justAdded))), label: Text(_justAdded ? 'Ajoute !' : 'Ajouter au panier', style: const TextStyle(fontWeight: FontWeight.bold))))),
          ]),
        );
      }),
    );
  }
}
