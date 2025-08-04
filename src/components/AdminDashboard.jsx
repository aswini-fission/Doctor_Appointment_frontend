import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  Collapse,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  InputAdornment,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '' });

  const [editOpen, setEditOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState({ _id: '', name: '', email: '', specialization: '' });

  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      const d = await api.get('/admin/doctors');
      const u = await api.get('/admin/users');
      setDoctors(d.data);
      setUsers(u.data);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
    }
  };

  const handleSearch = async (q) => {
    try {
      const res = await api.get(`/admin/search?q=${q}`);
      setDoctors(Array.isArray(res.data.doctors) ? res.data.doctors : []);
      setUsers(Array.isArray(res.data.users) ? res.data.users : []);
    } catch (err) {
      console.error('Search failed', err);
      setDoctors([]);
      setUsers([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (searchQuery.trim() !== '') {
      handleSearch(searchQuery);
    } else {
      fetchData();
    }
  }, [searchQuery]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/doctors', form);
      setForm({ name: '', email: '', password: '', specialization: '' });
      setFormVisible(false);
      setMessage('Doctor added successfully');
      fetchData();
    } catch (err) {
      console.error('Add doctor failed', err);
    }
  };

  const handleEditClick = (doctor) => {
    setEditDoctor(doctor);
    setEditOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      await api.put(`/admin/doctors/${editDoctor._id}`, editDoctor);
      setEditOpen(false);
      setMessage('Doctor updated successfully');
      fetchData();
    } catch (err) {
      console.error('Update doctor failed', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;
    try {
      await api.delete(`/admin/doctors/${id}`);
      setMessage('Doctor deleted successfully');
      fetchData();
    } catch (err) {
      console.error('Delete doctor failed', err);
    }
  };

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>

      {message && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="success">{message}</Alert>
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Button variant="contained" onClick={() => setFormVisible(!formVisible)}>
          {formVisible ? 'Cancel' : 'Add Doctor'}
        </Button>
        <TextField
          placeholder="Search doctors..."
          size="small"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Collapse in={formVisible}>
        <Paper sx={{ p: 2, mb: 4 }}>
          <form onSubmit={submit}>
            <TextField
              label="Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              fullWidth margin="normal"
            />
            <TextField
              label="Email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              fullWidth margin="normal"
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              fullWidth margin="normal"
            />
            <TextField
              label="Specialization"
              value={form.specialization}
              onChange={e => setForm({ ...form, specialization: e.target.value })}
              fullWidth margin="normal"
            />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>
              Save Doctor
            </Button>
          </form>
        </Paper>
      </Collapse>

      <Typography variant="h6" gutterBottom>Doctors</Typography>
      <Paper sx={{ mb: 4, p: 2 }}>
        {doctors.length === 0 ? (
          <Typography color="text.secondary">No doctors found.</Typography>
        ) : (
          <List>
            {doctors.map((d) => (
              <ListItem key={d._id} divider
                secondaryAction={
                  <>
                    <IconButton onClick={() => handleEditClick(d)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(d._id)}>
                      <DeleteIcon color="error" />
                    </IconButton>
                  </>
                }>
                <ListItemText primary={d.name} secondary={d.specialization} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      <Typography variant="h6" gutterBottom>Users</Typography>
      <Paper sx={{ p: 2 }}>
        {users.length === 0 ? (
          <Typography color="text.secondary">No user found.</Typography>
        ) : (
          <List>
            {users.map((u) => (
              <ListItem key={u._id} divider>
                <ListItemText primary={u.name} secondary={u.email} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)}>
        <DialogTitle>Edit Doctor</DialogTitle>
        <DialogContent>
          <TextField
            label="Name"
            fullWidth
            value={editDoctor.name}
            onChange={(e) => setEditDoctor({ ...editDoctor, name: e.target.value })}
            sx={{ mt: 2 }}
          />
          <TextField
            label="Email"
            fullWidth
            value={editDoctor.email}
            onChange={(e) => setEditDoctor({ ...editDoctor, email: e.target.value })}
            sx={{ mt: 2 }}
          />
          <TextField
            label="Specialization"
            fullWidth
            value={editDoctor.specialization}
            onChange={(e) => setEditDoctor({ ...editDoctor, specialization: e.target.value })}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSubmit}>Update</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
