import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Box,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../services/api';

export default function DoctorDashboard() {
  const [start, setStart] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showSlotModal, setShowSlotModal] = useState(false);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/doctor/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  };

  const fetchSlots = async () => {
    try {
      const res = await api.get('/doctor/myslots');
      setSlots(res.data);
    } catch (err) {
      console.error('Error fetching slots:', err);
    }
  };

  const submitSlot = async (e) => {
    e.preventDefault();

    if (!start) {
      setError('Please select a date and time');
      return;
    }

    try {
      await api.post('/doctor/slots', { start });
      setMessage('Slot added successfully');
      setError('');
      setStart('');
      fetchAppointments();
    } catch (err) {
      console.error('Error submitting slot:', err);
      setMessage('');
      setError(err.response?.data?.message || 'Failed to add slot');
    }
  };

  const deleteSlot = async (slotId) => {
    if (!window.confirm('Are you sure you want to delete this slot?')) return;

    try {
      await api.delete(`/doctor/slots/${slotId}`);
      fetchSlots();
    } catch (err) {
      console.error('Error deleting slot:', err);
      alert('Could not delete slot');
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <Container sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h4">Doctor Dashboard</Typography>
        <Button variant="outlined" onClick={() => {
          fetchSlots();
          setShowSlotModal(true);
        }}>
          View Slots
        </Button>
      </Box>

      {/* Add Slot Form */}
      <Typography variant="h6">Add Available Slot</Typography>
      <Box
        component="form"
        onSubmit={submitSlot}
        sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 2 }}
      >
        <TextField
          type="datetime-local"
          label="Select Date & Time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          required
          sx={{ flex: 1 }}
          InputLabelProps={{ shrink: true }}
        />
        <Button type="submit" variant="contained" color="primary">
          Add Slot
        </Button>
      </Box>

      {/* Feedback messages */}
      {message && <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

      {/* Appointments */}
      <Typography variant="h6" sx={{ mt: 4 }}>
        Appointments
      </Typography>
      <List>
        {appointments.length === 0 ? (
          <Typography>No appointments found.</Typography>
        ) : (
          appointments.map((a) => (
            <ListItem key={a._id} divider>
              <ListItemText
                primary={`Patient: ${a.userId?.name || 'Unknown'}`}
                secondary={`Slot: ${a.slotId?.start
                  ? new Date(a.slotId.start).toLocaleString()
                  : 'N/A'
                  }`}
              />
            </ListItem>
          ))
        )}
      </List>

      {/* View Slots Modal */}
      <Dialog open={showSlotModal} onClose={() => setShowSlotModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>Available Slots</DialogTitle>
        <DialogContent dividers>
          {Object.keys(slots).length === 0 ? (
            <Typography>No available slots</Typography>
          ) : (
            Object.entries(slots).map(([date, slotList]) => (
              <Box key={date} sx={{ mb: 2 }}>
                <Typography variant="subtitle1">{new Date(date).toDateString()}</Typography>
                <List>
                  {slotList.map((slot) => (
                    <ListItem
                      key={slot._id}
                      secondaryAction={
                        <IconButton edge="end" onClick={() => deleteSlot(slot._id)}>
                          <DeleteIcon color="error" />
                        </IconButton>
                      }
                    >
                      <ListItemText primary={new Date(slot.start).toLocaleString()} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            ))
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSlotModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
