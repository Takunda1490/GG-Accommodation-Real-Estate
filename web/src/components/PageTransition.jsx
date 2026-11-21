import { useEffect, useState } from 'react';

export default function PageTransition({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fade-in-page">
      {children}
    </div>
  );
}