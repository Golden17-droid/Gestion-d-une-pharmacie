import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Package, Phone, Mail, MapPin } from 'lucide-react';

export default function ViewSupplierDialog({ supplier, open, onClose }) {
  if (!supplier) return null;
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            {supplier.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Personne de contact</p>
              <p className="font-medium text-lg">{supplier.contact_person || '-'}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Statut</p>
              <Badge
                className={
                  supplier.status === 'actif'
                    ? 'bg-green-100 text-green-800 border-green-200'
                    : 'bg-red-100 text-red-800 border-red-200'
                }
              >
                {supplier.status}
              </Badge>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Phone className="w-4 h-4" />
                <span>Téléphone</span>
              </div>
              <p className="font-medium pl-6">{supplier.phone}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </div>
              <p className="font-medium pl-6">{supplier.email || '-'}</p>
            </div>
            
            <div className="col-span-2 space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <MapPin className="w-4 h-4" />
                <span>Adresse</span>
              </div>
              <p className="font-medium pl-6">{supplier.address || '-'}</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Ville</p>
              <p className="font-medium">{supplier.city || '-'}</p>
            </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              <strong>Fournisseur ajouté le:</strong> {new Date(supplier.created_date).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}