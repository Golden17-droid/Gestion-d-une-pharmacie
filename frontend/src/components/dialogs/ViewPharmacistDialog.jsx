import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, Calendar } from 'lucide-react';

export default function ViewPharmacistDialog({ user, open, onClose }) {
  if (!user) return null;
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-xl font-bold text-blue-700">
                {user.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            {user.full_name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </div>
              <p className="font-medium pl-6">{user.email}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Phone className="w-4 h-4" />
                <span>Téléphone</span>
              </div>
              <p className="font-medium pl-6">{user.phone || '-'}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Calendar className="w-4 h-4" />
                <span>Date d'embauche</span>
              </div>
              <p className="font-medium pl-6">
                {user.hire_date ? new Date(user.hire_date).toLocaleDateString('fr-FR') : '-'}
              </p>
            </div>
            
            <div className="space-y-1">
              <div className="text-slate-500 text-sm mb-1">Statut</div>
              <Badge
                className={
                  user.status === 'actif'
                    ? 'bg-green-100 text-green-800 border-green-200'
                    : 'bg-red-100 text-red-800 border-red-200'
                }
              >
                {user.status || 'actif'}
              </Badge>
            </div>
            
            {user.address && (
              <div className="col-span-2 space-y-1">
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>Adresse</span>
                </div>
                <p className="font-medium pl-6">{user.address}</p>
              </div>
            )}
          </div>
          
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              <strong>Compte créé le:</strong> {new Date(user.created_date).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}