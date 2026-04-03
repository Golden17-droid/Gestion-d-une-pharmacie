import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Pill, Package } from 'lucide-react';

export default function ViewMedicineDialog({ medicine, categories, open, onClose }) {
  if (!medicine) return null;
  
  const isLowStock = medicine.stock_quantity < medicine.minimum_stock;
  const daysUntilExpiry = Math.ceil(
    (new Date(medicine.expiration_date) - new Date()) / (1000 * 60 * 60 * 24)
  );
  const isExpiringSoon = daysUntilExpiry < 30;
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <Pill className="w-6 h-6 text-blue-600" />
            </div>
            {medicine.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Code</p>
              <p className="font-mono font-medium text-lg">{medicine.code}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Catégorie</p>
              <Badge variant="outline" className="text-base">
                {categories?.find(c => c.value === medicine.category)?.label}
              </Badge>
            </div>
            
            <div className="col-span-2 space-y-1">
              <p className="text-slate-500 text-sm">Description</p>
              <p className="font-medium">{medicine.description || '-'}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Prix d'achat</p>
              <p className="font-medium text-lg text-blue-600">
                {medicine.purchase_price?.toFixed(2)} Ar
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Prix de vente</p>
              <p className="font-medium text-lg text-green-600">
                {medicine.selling_price?.toFixed(2)} Ar
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Stock actuel</p>
              <p className={`font-bold text-xl ${isLowStock ? 'text-orange-600' : 'text-slate-800'}`}>
                {medicine.stock_quantity}
                {isLowStock && <span className="text-sm ml-2">(⚠️ Faible)</span>}
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Seuil minimal</p>
              <p className="font-medium text-lg">{medicine.minimum_stock}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Date d'expiration</p>
              <p className={`font-medium ${isExpiringSoon ? 'text-red-600' : 'text-slate-800'}`}>
                {new Date(medicine.expiration_date).toLocaleDateString('fr-FR')}
                {isExpiringSoon && <span className="text-sm ml-2">(⚠️ Bientôt périmé)</span>}
              </p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Fournisseur</p>
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-slate-400" />
                <p className="font-medium">{medicine.supplier_name || '-'}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-slate-700">
              <strong>Marge bénéficiaire:</strong> {' '}
              <span className="text-green-700 font-semibold">
                {((medicine.selling_price - medicine.purchase_price) / medicine.purchase_price * 100).toFixed(1)}%
              </span>
              {' '}({(medicine.selling_price - medicine.purchase_price).toFixed(2)} Ar par unité)
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}