import React from 'react';
import CustomerLoginForm from '../modules/auth/components/CustomerLoginForm';

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <CustomerLoginForm />
    </div>
  );
}
