// components/ui/wrapper.tsx
import { ReactNode } from 'react';

interface WrapperProps {
  children: ReactNode;
  styles?: string;
}

export default function Wrapper({ children, styles = '' }: WrapperProps) {
  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${styles}`}>
      {children}
    </div>
  );
}