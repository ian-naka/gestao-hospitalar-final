import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
}

function Container({ children }: ContainerProps) {
  return (
    <main className="min-h-[60vh] pt-4 px-8 pb-12 max-w-[1200px] mx-auto w-full ">
      {children}
    </main>
  );
}

export default Container;