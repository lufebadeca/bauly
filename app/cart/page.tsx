"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/cartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, Minus, Trash2, ShoppingBag, CreditCard, Truck, Tag } from 'lucide-react';

// Utility function to validate image URLs
const isValidImageUrl = (url: string | null): boolean => {
  if (!url) return false;
  
  // Check if it's an absolute URL (starts with http:// or https://)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
  
  // Check if it's a valid relative path (starts with /)
  if (url.startsWith('/')) {
    return true;
  }
  
  // Invalid URL format
  return false;
};

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, getCartSummary } = useCart();
  const summary = getCartSummary();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <ShoppingBag className="h-24 w-24 mx-auto mb-6 text-gray-300" />
          <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
          <p className="text-gray-600 mb-8">
            ¡Explora nuestro marketplace y encuentra artículos increíbles para agregar a tu carrito!
          </p>
          <Button asChild size="lg">
            <Link href="/marketplace">
              Explorar Marketplace
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/marketplace">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continuar Comprando
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Carrito de Compras</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Artículos ({items.length})
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearCart}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Vaciar Carrito
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="relative w-20 h-20 flex-shrink-0">
                    {item.imagen_url && isValidImageUrl(item.imagen_url) ? (
                      <Image
                        src={item.imagen_url}
                        alt={item.titulo}
                        fill
                        className="object-cover rounded"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                        <ShoppingBag className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{item.titulo}</h3>
                    <p className="text-gray-600">Vendido por: {item.seller_name}</p>
                    <p className="text-sm text-gray-500 capitalize">Tipo: {item.tipo}</p>
                    <p className="text-lg font-bold text-green-600 mt-2">
                      {formatPrice(item.precio_estimado)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                        className="w-16 text-center"
                        min="1"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatPrice(item.precio_estimado * item.quantity)}
                      </p>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Resumen del Pedido
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Price Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatPrice(summary.subtotal)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>IVA (19%):</span>
                  <span>{formatPrice(summary.tax)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Truck className="h-4 w-4" />
                    Envío:
                  </span>
                  <span className={summary.shipping === 0 ? 'text-green-600 font-medium' : ''}>
                    {summary.shipping === 0 ? 'Gratis' : formatPrice(summary.shipping)}
                  </span>
                </div>
                
                {summary.shipping === 0 && (
                  <p className="text-xs text-green-600">
                    ✓ Envío gratis por compras mayores a $100,000
                  </p>
                )}
                
                {summary.discount > 0 && (
                  <>
                    <div className="flex justify-between text-green-600">
                      <span className="flex items-center gap-1">
                        <Tag className="h-4 w-4" />
                        Descuento (5%):
                      </span>
                      <span>-{formatPrice(summary.discount)}</span>
                    </div>
                    <p className="text-xs text-green-600">
                      ✓ Descuento por compras mayores a $200,000
                    </p>
                  </>
                )}
                
                <hr />
                
                <div className="flex justify-between text-xl font-bold">
                  <span>Total a Pagar:</span>
                  <span className="text-green-600">{formatPrice(summary.total)}</span>
                </div>
              </div>

              {/* Discount Codes */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Código de Descuento:</label>
                <div className="flex gap-2">
                  <Input placeholder="Ingresa tu código" />
                  <Button variant="outline" size="sm">
                    Aplicar
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <Button className="w-full" size="lg">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Proceder al Pago
                </Button>
                
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/marketplace">
                    Continuar Comprando
                  </Link>
                </Button>
              </div>

              {/* Security Info */}
              <div className="text-xs text-gray-500 pt-4 border-t">
                <p className="flex items-center gap-1">
                  🔒 Pago seguro y protegido
                </p>
                <p>Aceptamos tarjetas de crédito y débito</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
