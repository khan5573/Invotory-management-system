import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Grid, Typography } from '@mui/material';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import { Shell } from '../components/Shell';

async function fetchDashboard() {
  const res = await api.get('/reports/dashboard');
  return res.data.data;
}

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard'], queryFn: fetchDashboard });

  const series = (data?.series?.dailySales || []).map((d) => ({
    date: d._id,
    revenue: d.revenue,
    profit: d.profit,
  }));

  return (
    <Shell>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Dashboard
      </Typography>

      {isLoading ? <Typography>Loading...</Typography> : null}
      {error ? (
        <Typography color="error">Dashboard failed (admin only). Login as admin.</Typography>
      ) : null}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Revenue (30 days)</Typography>
              <Typography variant="h5" fontWeight={800}>
                {Number(data?.kpis?.revenue || 0).toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Profit (30 days)</Typography>
              <Typography variant="h5" fontWeight={800}>
                {Number(data?.kpis?.profit || 0).toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Purchases (30 days)</Typography>
              <Typography variant="h5" fontWeight={800}>
                {Number(data?.kpis?.purchases || 0).toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Revenue trend
          </Typography>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <LineChart data={series}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="profit" stroke="#2e7d32" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </Shell>
  );
}

