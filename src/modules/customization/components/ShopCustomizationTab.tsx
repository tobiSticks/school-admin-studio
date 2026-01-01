import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Store, LayoutGrid, ShoppingCart, Package } from "lucide-react";

export const ShopCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const shop = customization.shop;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Store configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="shop-enabled">Enable Shop</Label>
            <Switch
              id="shop-enabled"
              checked={shop.general.enabled}
              onCheckedChange={(v) => updateCustomization('shop', { general: { enabled: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="store-name">Store Name</Label>
            <Input
              id="store-name"
              value={shop.general.storeName}
              onChange={(e) => updateCustomization('shop', { general: { storeName: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Input
              id="currency"
              value={shop.general.currency}
              onChange={(e) => updateCustomization('shop', { general: { currency: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tax-rate">Tax Rate (%)</Label>
            <Input
              id="tax-rate"
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={shop.general.taxRate}
              onChange={(e) => updateCustomization('shop', { general: { taxRate: parseFloat(e.target.value) || 0 } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5" />
            Display Settings
          </CardTitle>
          <CardDescription>Product display options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="products-per-page">Products Per Page</Label>
            <Input
              id="products-per-page"
              type="number"
              min={4}
              max={100}
              value={shop.display.productsPerPage}
              onChange={(e) => updateCustomization('shop', { display: { productsPerPage: parseInt(e.target.value) || 12 } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Grid Columns</Label>
            <Select
              value={String(shop.display.gridColumns)}
              onValueChange={(v) => updateCustomization('shop', { display: { gridColumns: parseInt(v) as 2 | 3 | 4 } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Columns</SelectItem>
                <SelectItem value="3">3 Columns</SelectItem>
                <SelectItem value="4">4 Columns</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-stock">Show Stock Status</Label>
            <Switch
              id="show-stock"
              checked={shop.display.showStock}
              onCheckedChange={(v) => updateCustomization('shop', { display: { showStock: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-ratings">Show Ratings</Label>
            <Switch
              id="show-ratings"
              checked={shop.display.showRatings}
              onCheckedChange={(v) => updateCustomization('shop', { display: { showRatings: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Checkout Settings
          </CardTitle>
          <CardDescription>Order configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="guest-checkout">Guest Checkout</Label>
            <Switch
              id="guest-checkout"
              checked={shop.checkout.guestCheckout}
              onCheckedChange={(v) => updateCustomization('shop', { checkout: { guestCheckout: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="min-order">Min Order Amount</Label>
            <Input
              id="min-order"
              type="number"
              min={0}
              value={shop.checkout.minOrderAmount}
              onChange={(e) => updateCustomization('shop', { checkout: { minOrderAmount: parseFloat(e.target.value) || 0 } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-order">Max Order Amount</Label>
            <Input
              id="max-order"
              type="number"
              min={0}
              value={shop.checkout.maxOrderAmount}
              onChange={(e) => updateCustomization('shop', { checkout: { maxOrderAmount: parseFloat(e.target.value) || 0 } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Inventory Settings
          </CardTitle>
          <CardDescription>Stock management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="low-stock-alert">Low Stock Alert Threshold</Label>
            <Input
              id="low-stock-alert"
              type="number"
              min={0}
              value={shop.inventory.lowStockAlert}
              onChange={(e) => updateCustomization('shop', { inventory: { lowStockAlert: parseInt(e.target.value) || 5 } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="out-of-stock-display">Show Out of Stock Items</Label>
            <Switch
              id="out-of-stock-display"
              checked={shop.inventory.outOfStockDisplay}
              onCheckedChange={(v) => updateCustomization('shop', { inventory: { outOfStockDisplay: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="restock-notification">Restock Notifications</Label>
            <Switch
              id="restock-notification"
              checked={shop.inventory.restockNotification}
              onCheckedChange={(v) => updateCustomization('shop', { inventory: { restockNotification: v } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
