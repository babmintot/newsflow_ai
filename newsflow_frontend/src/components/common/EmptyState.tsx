import React from 'react';
import { Button } from '@/components/ui/Button';

interface EmptyStateProps {
  title: string;
  description: string;
  onReset?: () => void;
  icon?: string;
}

export function EmptyState({ title, description, onReset, icon = '🔍' }: EmptyStateProps) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '48px 24px',
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
        margin: '24px 0',
      }}
    >
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>{title}</h3>
      <p style={{ margin: '0 0 24px 0', color: '#666' }}>{description}</p>
      {onReset && (
        <Button variant="secondary" onClick={onReset}>
          Сбросить фильтры
        </Button>
      )}
    </div>
  );
}