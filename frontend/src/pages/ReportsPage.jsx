import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Grid, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { api } from '../lib/api';
import { Shell } from '../components/Shell';

async function fetchReports() {
  const from = dayjs().subtract(30, 'day').toISOString();
  const to = dayjs().toISOString();
  const [sales, purchases, profit] = await Promise.all([
    api.get('/reports/sales', { params: { from, to } }),
    api.get('/reports/purchases', { params: { from, to } }),
    api.get('/reports/profit', { params: { from, to } }),
  ]);
  return {
    sales: sales.data.data,
    purchases: purchases.data.data,
    profit: profit.data.data,
  };
}

export function ReportsPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ['reports'], queryFn: fetchReports });

  return (
    <Shell>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Reports (last 30 days)
      </Typography>

      {isLoading ? <Typography>Loading...</Typography> : null}
      {error ? <Typography color="error">Failed to load reports.</Typography> : null}

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Sales</Typography>
              <Typography variant="h6" fontWeight={800}>
                Count: {data?.sales?.count || 0}
              </Typography>
              <Typography>Revenue: {Number(data?.sales?.totalAmount || 0).toFixed(2)}</Typography>
              <Typography>Profit: {Number(data?.sales?.profitAmount || 0).toFixed(2)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Purchases</Typography>
              <Typography variant="h6" fontWeight={800}>
                Count: {data?.purchases?.count || 0}
              </Typography>
              <Typography>Cost: {Number(data?.purchases?.totalCost || 0).toFixed(2)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="overline">Profit</Typography>
              <Typography variant="h6" fontWeight={800}>
                Revenue: {Number(data?.profit?.revenue || 0).toFixed(2)}
              </Typography>
              <Typography>Profit: {Number(data?.profit?.profit || 0).toFixed(2)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Shell>
  );
}

