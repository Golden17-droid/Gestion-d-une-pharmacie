import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { createPageUrl } from '../../lib/utils';

export default function RestockRequestsList({ requests }) {
  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="border-b bg-slate-50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Demandes d'Appro</CardTitle>
          <Link to={createPageUrl('RestockRequests')}>
            <Button variant="ghost" size="sm">Voir tout</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {requests.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-sm">
            Aucune demande
          </div>
        ) : (
          <div className="divide-y">
            {requests.slice(0, 3).map((request) => (
              <div key={request.id} className="p-3 hover:bg-slate-50 transition-colors">
                <p className="font-medium text-sm text-slate-800">#{request.request_number}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {request.pharmacist_name}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {request.items?.map(item => item.medicine_name).join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}