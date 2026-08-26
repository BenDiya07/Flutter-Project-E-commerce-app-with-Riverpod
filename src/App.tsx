import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Smartphone, 
  Code2, 
  Award, 
  Moon, 
  Sun, 
  Boxes, 
  ExternalLink,
  GitBranch
} from 'lucide-react';
import { 
  Product, 
  CartState, 
  FilterState, 
  UserProfile, 
  DeviceMode, 
  MainView 
} from './types/ecommerceTypes';
import { MOCK_PRODUCTS, MOCK_USER } from './data/mockProducts';
import { FlutterSimulator } from './components/FlutterSimulator';
import { RiverpodStateInspector } from './components/RiverpodStateInspector';
import { CodeInspector } from './components/CodeInspector';
import { GradingRubric } from './components/GradingRubric';
import { DeviceFrame } from './components/DeviceFrame';

export default function App() {
  const [mainView, setMainView] = useState<MainView>('simulator');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('mobile');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [asyncStatus, setAsyncStatus] = useState<'data' | 'loading' | 'error'>('data');

  // State mimicking Riverpod Providers
  const [products] = useState<Product[]>(MOCK_PRODUCTS);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('shopverse_favorites');
      return saved ? new Set(JSON.parse(saved)) : new Set(['prod-1', 'prod-3']);
    } catch {
      return new Set(['prod-1', 'prod-3']);
    }
  });

  const [cartState, setCartState] = useState<CartState>({
    items: [
      { product: MOCK_PRODUCTS[0], quantity: 1, selectedColor: 'Noir Minéral' },
      { product: MOCK_PRODUCTS[2], quantity: 1, selectedColor: 'Rouge Crimson' },
    ],
    subtotal: 349.99 + 159.99,
    discount: 0,
    shipping: 0,
    total: 349.99 + 159.99,
    appliedCoupon: undefined,
  });

  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    selectedCategory: 'All',
    maxPrice: 2000,
    minRating: 0,
    inStockOnly: false,
    sortBy: 'popularity',
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_USER);

  // Recalculate cart totals when items or coupon changes
  const recalculateCart = (items: CartState['items'], coupon?: string): CartState => {
    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    let discount = 0;
    if (coupon === 'SAVE20') {
      discount = subtotal * 0.2;
    } else if (coupon === 'WELCOME10') {
      discount = subtotal * 0.1;
    }
    const total = Math.max(0, subtotal - discount);
    return {
      items,
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      shipping: 0,
      total: parseFloat(total.toFixed(2)),
      appliedCoupon: coupon,
    };
  };

  // Add to cart (Riverpod cartProvider method)
  const handleAddToCart = (product: Product, quantity: number = 1, color?: string) => {
    setCartState((prev) => {
      const existingIdx = prev.items.findIndex(
        (i) => i.product.id === product.id && i.selectedColor === color
      );
      let updatedItems;
      if (existingIdx >= 0) {
        updatedItems = prev.items.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        updatedItems = [...prev.items, { product, quantity, selectedColor: color }];
      }
      return recalculateCart(updatedItems, prev.appliedCoupon);
    });
  };

  // Update quantity
  const handleUpdateCartQuantity = (productId: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId, color);
      return;
    }
    setCartState((prev) => {
      const updatedItems = prev.items.map((item) =>
        item.product.id === productId && item.selectedColor === color
          ? { ...item, quantity }
          : item
      );
      return recalculateCart(updatedItems, prev.appliedCoupon);
    });
  };

  // Remove from cart
  const handleRemoveFromCart = (productId: string, color?: string) => {
    setCartState((prev) => {
      const updatedItems = prev.items.filter(
        (item) => !(item.product.id === productId && item.selectedColor === color)
      );
      return recalculateCart(updatedItems, prev.appliedCoupon);
    });
  };

  // Apply Coupon
  const handleApplyCoupon = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (clean === 'SAVE20' || clean === 'WELCOME10') {
      setCartState((prev) => recalculateCart(prev.items, clean));
      return true;
    }
    return false;
  };

  const handleRemoveCoupon = () => {
    setCartState((prev) => recalculateCart(prev.items, undefined));
  };

  const handleClearCart = () => {
    setCartState({
      items: [],
      subtotal: 0,
      discount: 0,
      shipping: 0,
      total: 0,
      appliedCoupon: undefined,
    });
  };

  // Toggle favorite with persistence
  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      try {
        localStorage.setItem('shopverse_favorites', JSON.stringify(Array.from(next)));
      } catch (e) {
        console.error('Storage error', e);
      }
      return next;
    });
  };

  const handleClearFavorites = () => {
    setFavorites(new Set());
    try {
      localStorage.removeItem('shopverse_favorites');
    } catch {}
  };

  // Filter state updater
  const handleUpdateFilter = (updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  const handleResetFilter = () => {
    setFilterState({
      searchQuery: '',
      selectedCategory: 'All',
      maxPrice: 2000,
      minRating: 0,
      inStockOnly: false,
      sortBy: 'popularity',
    });
  };

  // Checkout simulation
  const handleCheckout = () => {
    if (cartState.items.length === 0) return;
    const newOrder = {
      id: `CMD-${Math.floor(10000 + Math.random() * 90000)}`,
      date: "Aujourd'hui à " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      total: cartState.total,
      status: 'Processing' as const,
      itemsCount: cartState.items.reduce((sum, item) => sum + item.quantity, 0),
    };
    setUserProfile((prev) => ({
      ...prev,
      rewardPoints: prev.rewardPoints + Math.floor(cartState.total * 0.1),
      orders: [newOrder, ...prev.orders],
    }));
    handleClearCart();
  };

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleRetryAsync = () => {
    setAsyncStatus('loading');
    setTimeout(() => {
      setAsyncStatus('data');
    }, 800);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0A0C10] text-gray-100 font-sans">
      {/* Top Application Header */}
      <header className="flex h-14 w-full items-center justify-between border-b border-[#21262D] bg-[#11141D] px-4 md:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-md shadow-indigo-900/30">
            <ShoppingBag size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm md:text-base font-extrabold tracking-tight text-white">
                ShopVerse
              </h1>
              <span className="rounded bg-indigo-600/20 px-1.5 py-0.5 text-[10px] font-mono font-bold text-indigo-400 border border-indigo-500/30">
                Flutter & Riverpod
              </span>
            </div>
          </div>
        </div>

        {/* Center Tabs: Simulator vs Riverpod Inspector vs Code vs Rubric */}
        <div className="flex items-center rounded-xl border border-[#30363D] bg-[#161B22] p-1">
          <button
            id="tab-simulator"
            onClick={() => setMainView('simulator')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mainView === 'simulator'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Smartphone size={14} />
            <span className="hidden sm:inline">Simulateur Flutter</span>
            <span className="sm:hidden">App</span>
          </button>

          <button
            id="tab-inspector"
            onClick={() => setMainView('inspector')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mainView === 'inspector'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Boxes size={14} />
            <span className="hidden sm:inline">Inspecteur Riverpod</span>
            <span className="sm:hidden">Providers</span>
          </button>

          <button
            id="tab-code"
            onClick={() => setMainView('code')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mainView === 'code'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code2 size={14} />
            <span className="hidden sm:inline">Code Dart (lib/)</span>
            <span className="sm:hidden">Code</span>
          </button>

          <button
            id="tab-rubric"
            onClick={() => setMainView('rubric')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mainView === 'rubric'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Award size={14} />
            <span className="hidden sm:inline">Barème (100 pts)</span>
            <span className="sm:hidden">100 pts</span>
          </button>
        </div>

        {/* Right Info Pill */}
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/BenDiya07/Flutter-Project-Multi-screen-app-with-navigation"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#161B22] px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:text-white transition"
          >
            <GitBranch size={13} className="text-emerald-400" />
            <span className="font-mono text-[11px]">GitHub Repo</span>
            <ExternalLink size={11} className="text-gray-400" />
          </a>

          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#161B22] px-2.5 py-1.5 text-xs font-medium text-gray-300 hover:text-white transition"
            title="Basculer le thème Flutter"
          >
            {isDarkMode ? <Moon size={14} className="text-amber-400" /> : <Sun size={14} className="text-amber-500" />}
            <span className="hidden md:inline font-mono">{isDarkMode ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </header>

      {/* Main Viewport Content */}
      <div className="flex-1 flex overflow-hidden">
        {mainView === 'simulator' && (
          <DeviceFrame deviceMode={deviceMode} onDeviceChange={setDeviceMode}>
            <FlutterSimulator
              products={products}
              cartState={cartState}
              favorites={favorites}
              filterState={filterState}
              userProfile={userProfile}
              isDarkMode={isDarkMode}
              asyncStatus={asyncStatus}
              deviceMode={deviceMode}
              onAddToCart={handleAddToCart}
              onUpdateCartQuantity={handleUpdateCartQuantity}
              onRemoveFromCart={handleRemoveFromCart}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              onClearCart={handleClearCart}
              onToggleFavorite={handleToggleFavorite}
              onClearFavorites={handleClearFavorites}
              onUpdateFilter={handleUpdateFilter}
              onResetFilter={handleResetFilter}
              onCheckout={handleCheckout}
              onToggleTheme={toggleTheme}
              onRetryAsync={handleRetryAsync}
            />
          </DeviceFrame>
        )}

        {mainView === 'inspector' && (
          <RiverpodStateInspector
            cartState={cartState}
            favorites={favorites}
            filterState={filterState}
            userProfile={userProfile}
            isDarkMode={isDarkMode}
            asyncStatus={asyncStatus}
            onSimulateStatusChange={setAsyncStatus}
            products={products}
          />
        )}

        {mainView === 'code' && <CodeInspector />}

        {mainView === 'rubric' && <GradingRubric />}
      </div>
    </div>
  );
}
