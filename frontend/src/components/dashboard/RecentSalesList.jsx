import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { createPageUrl } from '../../lib/utils';

export default function RecentSalesList({ sales }) {
  return (
    <Card className="border-0 shadow-md lg:col-span-2">
      <CardHeader className="border-b bg-slate-50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Ventes Récentes</CardTitle>
          <Link to={createPageUrl('Sales')}>
            <Button variant="ghost" size="sm">Voir tout</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {sales.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            Aucune vente enregistrée
          </div>
        ) : (
          <div className="divide-y">
            {sales.slice(0, 5).map((sale) => (
              <div key={sale.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">#{sale.sale_number}</p>
                    <p className="text-sm text-slate-500">
                      Par {sale.pharmacist_name}
                      {sale.customer_name && ` • Client: ${sale.customer_name}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">{sale.total_amount?.toFixed(2)} Ar</p>
                    <Badge variant="outline" className="mt-1">
                      {sale.payment_method}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}