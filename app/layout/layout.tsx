'use client';

import { Layout } from '@/src/components/Layout';
import { ReactNode } from 'react';

export default function LayoutWrapper({ children }: { children: ReactNode }) {
  return <Layout>{children}</Layout>;
}

