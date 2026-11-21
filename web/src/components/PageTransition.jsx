import { useEffect, useState } from 'react';

export default function PageTransition({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`fade-in-page ${mounted ? '' : 'opacity-0 translate-y-2'}`}>
      {children}
    </div>
  );
}