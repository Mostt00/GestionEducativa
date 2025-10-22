'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analíticas del Sistema (Admin)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Este módulo está en construcción. Aquí los administradores podrán ver las analíticas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
