import React from 'react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/shared/EmptyState';
import { Card } from '../components/ui/Card';

export const RoutePlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="stack"><PageHeader className="page-header--flush" title={title} />
    <Card><EmptyState title={`${title} is coming soon`} description="This module is planned for a later stage." /></Card></div>
);
export default RoutePlaceholder;
