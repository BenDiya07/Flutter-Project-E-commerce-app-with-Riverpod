import 'package:flutter/material.dart';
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
