import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function createPageUrl(pageName) {
  const routes = {
    // Admin Routes
    'Dashboard': '/admin',
    'Pharmacists': '/admin/users', // Assuming 'users' is for managing pharmacists/users
    'Medicines': '/admin/medicines',
    'Suppliers': '/admin/suppliers',
    'RestockRequests': '/admin/restock',
    'Sales': '/admin/sales',
    'Alerts': '/admin/alerts', // Might need to create this route or map to dashboard
    
    // Pharmacist Routes
    'PharmacistDashboard': '/pharmacist',
    'Sell': '/pharmacist/pos',
    'MySales': '/pharmacist/sales',
    'RequestRestock': '/pharmacist/restock',
    'PharmacistAlerts': '/pharmacist/alerts', // Might need to create this route
    
    // Auth
    'Login': '/login',
  };

  return routes[pageName] || '#';
}
