import React, { useState, useEffect } from 'react';

export default function Router({ children }) {
  const [currentPath, setCurrentPath] = useState(window.location.hash.slice(1) || '/dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash.slice(1) || '/dashboard');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <>
      {React.Children.map(children, child =>
        child.props.path === currentPath ? child.props.children : null
      )}
    </>
  );
}

export function navigate(path) {
  window.location.hash = path;
}

export function Link({ href, children, className, ...props }) {
  return (
    <a
      {...props}
      className={className}
      href={`#${href}`}
      onClick={(e) => {
        e.preventDefault();
        navigate(href);
      }}
      style={{ textDecoration: 'none' }}
    >
      {children}
    </a>
  );
}
