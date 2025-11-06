import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { Footer } from './components/Footer';
import { CartSidebar } from './components/CartSidebar';
import { WishlistSidebar } from './components/WishlistSidebar';
import { generateProducts } from './services/geminiService';
import { Product } from './types';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Hero } from './components/Hero';
import { FeaturedProduct } from './components/FeaturedProduct';
import { FeaturedBrands } from './components/FeaturedBrands';
import { ProductModal } from './components/ProductModal';

function MainApp() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async (query: string = "latest trends") => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedProducts = await generateProducts(query);
      setProducts(fetchedProducts);
    } catch (err)      setError("Failed to fetch products. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (query: string) => {
    fetchProducts(query);
  };
  
  const handleQuickView = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const featuredProduct = products.length > 0 ? products[0] : null;

  return (
    <div className="bg-background text-primary font-sans antialiased">
      <Hero 
        image={featuredProduct?.image}
        isLoading={isLoading}
        onShopNow={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })} 
      />
      <AnnouncementBar />
      <Header 
        onSearch={handleSearch} 
        onCartClick={() => setIsCartOpen(true)}
        onWishlistClick={() => setIsWishlistOpen(true)}
      />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8">
        <FeaturedProduct product={featuredProduct} isLoading={isLoading} />
        <div id="products" className="my-16 md:my-24">
           <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary text-center mb-12">Our Collection</h2>
           <ProductList products={products} isLoading={isLoading} onQuickView={handleQuickView} />
           {error && <p className="text-center text-red-500 mt-8">{error}</p>}
        </div>
        <div className="my-16 md:my-24">
            <FeaturedBrands />
        </div>
      </main>
      <Footer />
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <WishlistSidebar isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />
      <ProductModal product={selectedProduct} onClose={handleCloseModal} />
    </div>
  );
}

export default function App() {
  return (
    <WishlistProvider>
        <CartProvider>
            <MainApp />
        </CartProvider>
    </WishlistProvider>
  );
}