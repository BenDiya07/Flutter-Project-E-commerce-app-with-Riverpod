import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../models/product.dart';
import '../providers/favorites_provider.dart';
import '../providers/cart_provider.dart';

class ProductCard extends ConsumerStatefulWidget {
  final Product product;
  final VoidCallback? onAddToCart;

  const ProductCard({
    super.key,
    required this.product,
    this.onAddToCart,
  });

  @override
  ConsumerState<ProductCard> createState() => _ProductCardState();
}

class _ProductCardState extends ConsumerState<ProductCard>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  bool _showAddedFeedback = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _scaleAnimation = Tween<double>(begin: 1.0, end: 1.3).animate(
      CurvedAnimation(parent: _animationController, curve: Curves.elasticOut),
    );
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _handleAddToCart() async {
    ref.read(cartProvider.notifier).addItem(widget.product);
    if (widget.onAddToCart != null) widget.onAddToCart!();
    setState(() => _showAddedFeedback = true);
    await _animationController.forward();
    await _animationController.reverse();
    if (mounted) setState(() => _showAddedFeedback = false);
    if (mounted) {
      ScaffoldMessenger.of(context).hideCurrentSnackBar();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('${widget.product.title} ajoute au panier !'),
          duration: const Duration(seconds: 1),
          behavior: SnackBarBehavior.floating,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isFavorite = ref.watch(favoritesProvider).contains(widget.product.id);
    final theme = Theme.of(context);
    return GestureDetector(
      onTap: () => context.push('/product/${widget.product.id}'),
      child: Container(
        decoration: BoxDecoration(
          color: theme.cardColor,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: theme.dividerColor.withOpacity(0.08)),
          boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 10, offset: const Offset(0, 4))],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(18)),
                  child: AspectRatio(
                    aspectRatio: 1.1,
                    child: Hero(
                      tag: 'product-img-${widget.product.id}',
                      child: Image.network(widget.product.imageUrl, fit: BoxFit.cover, errorBuilder: (_, __, ___) => Container(color: Colors.grey.shade800, child: const Icon(Icons.broken_image_rounded, color: Colors.grey))),
                    ),
                  ),
                ),
                if (widget.product.hasDiscount)
                  Positioned(
                    top: 10, left: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(color: const Color(0xFFF43F5E), borderRadius: BorderRadius.circular(8)),
                      child: Text('-${widget.product.discountPercentage}%', style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                    ),
                  ),
                Positioned(
                  top: 10, right: 10,
                  child: GestureDetector(
                    onTap: () => ref.read(favoritesProvider.notifier).toggleFavorite(widget.product.id),
                    child: Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(color: Colors.black.withOpacity(0.5), shape: BoxShape.circle),
                      child: AnimatedScale(duration: const Duration(milliseconds: 200), scale: isFavorite ? 1.15 : 1.0, child: Icon(isFavorite ? Icons.favorite_rounded : Icons.favorite_border_rounded, color: isFavorite ? const Color(0xFFF43F5E) : Colors.white, size: 18)),
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(widget.product.category.toUpperCase(), style: TextStyle(color: theme.colorScheme.primary, fontSize: 9, fontWeight: FontWeight.w800, letterSpacing: 0.8)),
                  const SizedBox(height: 4),
                  Text(widget.product.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  const SizedBox(height: 6),
                  Row(children: [const Icon(Icons.star_rounded, size: 14, color: Colors.amber), const SizedBox(width: 3), Text(widget.product.rating.toString(), style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)), const SizedBox(width: 4), Text('(${widget.product.reviewCount})', style: TextStyle(fontSize: 10, color: Colors.grey.shade500))]),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('\$${widget.product.price.toStringAsFixed(2)}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900)), if (widget.product.originalPrice != null) Text('\$${widget.product.originalPrice!.toStringAsFixed(2)}', style: TextStyle(fontSize: 10, decoration: TextDecoration.lineThrough, color: Colors.grey.shade500))]),
                      ScaleTransition(scale: _scaleAnimation, child: IconButton.filled(style: IconButton.styleFrom(backgroundColor: _showAddedFeedback ? Colors.green : theme.colorScheme.primary, padding: const EdgeInsets.all(6), minimumSize: const Size(32, 32)), onPressed: _handleAddToCart, icon: Icon(_showAddedFeedback ? Icons.check_rounded : Icons.add_shopping_cart_rounded, size: 16, color: Colors.white))),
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
