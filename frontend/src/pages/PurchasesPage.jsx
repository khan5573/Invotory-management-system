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

async function fetchPurchases() {
  const res = await api.get('/purchases', { params: { page: 1, limit: 50 } });
  return res.data.data.items;
}

async function fetchCatalog() {
  const res = await api.get('/catalog', { params: { page: 1, limit: 200, type: 'product' } });
  return res.data.data.items;
}

export function PurchasesPage() {
  const qc = useQueryClient();
  const purchasesQ = useQuery({ queryKey: ['purchases'], queryFn: fetchPurchases });
  const catalogQ = useQuery({ queryKey: ['catalog-products'], queryFn: fetchCatalog });
  const [open, setOpen] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const [form, setForm] = React.useState({
    vendorName: '',
    invoiceNo: '',
    lines: [{ item: '', qty: 1, unitCost: 0 }],
  });

  const createMut = useMutation({
    mutationFn: (payload) => api.post('/purchases', payload),
    onSuccess: async () => {
      setMsg('Purchase saved');
      setOpen(false);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['purchases'] }),
        qc.invalidateQueries({ queryKey: ['catalog'] }),
        qc.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
    onError: (e) => setMsg(e?.response?.data?.message || 'Save failed'),
  });

  const products = catalogQ.data || [];

  return (
    <Shell>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Grid item>
          <Typography variant="h5" fontWeight={800}>
            Purchases
          </Typography>
        </Grid>
        <Grid item>
          <Button variant="contained" onClick={() => setOpen(true)}>
            New purchase
          </Button>
        </Grid>
      </Grid>

      {msg ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          {msg}
        </Alert>
      ) : null}

      {purchasesQ.isLoading ? <Typography>Loading...</Typography> : null}
      {purchasesQ.error ? <Typography color="error">Failed to load purchases.</Typography> : null}

      <Grid container spacing={2}>
        {(purchasesQ.data || []).map((p) => (
          <Grid key={p._id} item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography fontWeight={800}>
                  {p.vendorName || 'Vendor'} {p.invoiceNo ? `• ${p.invoiceNo}` : ''}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Total cost: {p.totalCost}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Lines: {p.lines?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>New purchase</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, mt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vendor name"
                value={form.vendorName}
                onChange={(e) => setForm((f) => ({ ...f, vendorName: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Invoice no"
                value={form.invoiceNo}
                onChange={(e) => setForm((f) => ({ ...f, invoiceNo: e.target.value }))}
              />
            </Grid>
          </Grid>

          {form.lines.map((l, idx) => (
            <Grid container spacing={2} key={idx}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  select
                  label="Product"
                  value={l.item}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      lines: f.lines.map((x, i) => (i === idx ? { ...x, item: e.target.value } : x)),
                    }))
                  }
                >
                  {products.map((p) => (
                    <MenuItem key={p._id} value={p._id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Qty"
                  value={l.qty}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      lines: f.lines.map((x, i) =>
                        i === idx ? { ...x, qty: Number(e.target.value) } : x
                      ),
                    }))
                  }
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Unit cost"
                  value={l.unitCost}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      lines: f.lines.map((x, i) =>
                        i === idx ? { ...x, unitCost: Number(e.target.value) } : x
                      ),
                    }))
                  }
                />
              </Grid>
            </Grid>
          ))}

          <Button
            onClick={() =>
              setForm((f) => ({ ...f, lines: [...f.lines, { item: '', qty: 1, unitCost: 0 }] }))
            }
          >
            Add line
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => createMut.mutate(form)}
            disabled={createMut.isPending}
          >
            {createMut.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Shell>
  );
}

