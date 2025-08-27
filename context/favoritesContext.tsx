"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export type FavoriteItem = {
  id: string;
  titulo: string;
  precio_estimado: number;
  imagen_url: string | null;
  tipo: 'vinyl' | 'card' | 'book' | 'manga' | 'otro';
  user_id: string;
  seller_name: string;
  dateAdded: string;
};

type FavoritesContextType = {
  favorites: FavoriteItem[];
  addToFavorites: (item: Omit<FavoriteItem, 'dateAdded'>) => void;
  removeFromFavorites: (itemId: string) => void;
  isFavorite: (itemId: string) => boolean;
  clearFavorites: () => void;
  favoriteCount: number;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('triasure_favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Error loading favorites from localStorage:', error);
      }
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('triasure_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addToFavorites = (newItem: Omit<FavoriteItem, 'dateAdded'>) => {
    setFavorites(prevFavorites => {
      const existingItem = prevFavorites.find(item => item.id === newItem.id);
      if (!existingItem) {
        return [...prevFavorites, { ...newItem, dateAdded: new Date().toISOString() }];
      }
      return prevFavorites;
    });
  };

  const removeFromFavorites = (itemId: string) => {
    setFavorites(prevFavorites => prevFavorites.filter(item => item.id !== itemId));
  };

  const isFavorite = (itemId: string) => {
    return favorites.some(item => item.id === itemId);
  };

  const clearFavorites = () => {
    setFavorites([]);
  };

  const favoriteCount = favorites.length;

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      clearFavorites,
      favoriteCount
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
