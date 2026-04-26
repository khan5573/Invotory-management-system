import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { api } from '../lib/api';
import { Shell } from '../components/Shell';

async function fetchCatalog() {
  const res = await api.get('/catalog', { params: { page: 1, limit: 50 } });
  return res.data.data.items;
}

export function CatalogPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ['catalog'], queryFn: fetchCatalog });
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    type: 'product',
    name: '',
    sku: '',
    unit: 'pcs',
    purchasePrice: 0,
    salePrice: 0,
    stockQty: 0,
  });
  const [msg, setMsg] = React.useState('');

  const createMut = useMutation({
    mutationFn: (payload) => api.post('/catalog', payload),
    onSuccess: async () => {
      setMsg('Created');
      setOpen(false);
      await qc.invalidateQueries({ queryKey: ['catalog'] });
    },
    onError: (e) => setMsg(e?.response?.data?.message || 'Create failed (admin only)'),
  });

  return (
    <Shell>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Grid item>
          <Typography variant="h5" fontWeight={800}>
            Catalog (Products & Services)
          </Typography>
        </Grid>
        <Grid item>
          <Button variant="contained" onClick={() => setOpen(true)}>
            Add item (admin)
          </Button>
        </Grid>
      </Grid>

      {msg ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          {msg}
        </Alert>
      ) : null}

      {isLoading ? <Typography>Loading...</Typography> : null}
      {error ? <Typography color="error">Failed to load catalog.</Typography> : null}

      <Grid container spacing={2}>
        {(data || []).map((it) => (
          <Grid key={it._id} item xs={12} md={6} lg={4}>
            <Card>
              <CardContent>
                <Typography fontWeight={800}>{it.name}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {it.type.toUpperCase()} {it.sku ? `• SKU: ${it.sku}` : ''} {it.unit ? `• ${it.unit}` : ''}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Purchase: {it.purchasePrice} • Sale: {it.salePrice}
                </Typography>
                <Typography variant="body2">Stock: {it.stockQty}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add catalog item</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, mt: 1 }}>
          <TextField
            select
            label="Type"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          >
            <MenuItem value="product">Product</MenuItem>
            <MenuItem value="service">Service</MenuItem>
          </TextField>
          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <TextField
            label="SKU (optional)"
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
          />
          <TextField
            label="Unit"
            value={form.unit}
            onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
          />
          <TextField
            label="Purchase price"
            type="number"
            value={form.purchasePrice}
            onChange={(e) => setForm((f) => ({ ...f, purchasePrice: Number(e.target.value) }))}
          />
          <TextField
            label="Sale price"
            type="number"
            value={form.salePrice}
            onChange={(e) => setForm((f) => ({ ...f, salePrice: Number(e.target.value) }))}
          />
          <TextField
            label="Initial stock (products only)"
            type="number"
            value={form.stockQty}
            onChange={(e) => setForm((f) => ({ ...f, stockQty: Number(e.target.value) }))}
            disabled={form.type === 'service'}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => createMut.mutate(form)}
            disabled={createMut.isPending}
          >
            {createMut.isPending ? 'Saving...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Shell>
  );
}

