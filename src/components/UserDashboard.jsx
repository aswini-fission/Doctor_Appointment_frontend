import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Container,
  Typography,
  Box,
  Button,
  ListSubheader,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  Alert,
  Divider,
  FormControl,
  InputLabel,
} from '@mui/material';

export default function UserDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [slot, setSlot] = useState('');
  const [slots, setSlots] = useState({});
  const [open, setOpen] = useState(false);
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      const doc = await api.get('/user/doctors');
      const appts = await api.get('/user/appointments');
      setDoctors(doc.data);
      setAppointments(
        appts.data.sort(
          (a, b) => new Date(a.slotId?.start) - new Date(b.slotId?.start)
        )
      );
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  };

  const fetchSlots = async (doctorId) => {
    try {
      const res = await api.get(`/user/slots?doctorId=${doctorId}`);
      const grouped = res.data;

      const sortedGrouped = Object.keys(grouped)
        .sort()
        .reduce((acc, dateKey) => {
          acc[dateKey] = grouped[dateKey].sort(
            (a, b) => new Date(a.start) - new Date(b.start)
          );
          return acc;
        }, {});

      setSlots(sortedGrouped);
    } catch (err) {
      console.error('Error fetching slots:', err);
      setSlots({});
    }
  };

  const handleBook = async () => {
    if (!selectedDoctor || !slot) {
      alert('Please select both doctor and slot');
      return;
    }
    try {
      await api.post('/user/appointments', {
        doctorId: selectedDoctor,
        slotId: slot,
      });
      setSuccessMsg('Appointment booked successfully');
      setOpen(false);
      setSelectedDoctor('');
      setSlot('');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert('Booking failed');
      console.error(err);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.delete(`/user/appointments/${id}`);
      setSuccessMsg('Appointment cancelled successfully');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert('Cancellation failed');
      console.error(err);
    }
  };

  const filteredDoctors = specializationFilter
    ? doctors.filter((doc) => doc.specialization === specializationFilter)
    : doctors;

  const uniqueSpecializations = [...new Set(doctors.map((d) => d.specialization))];

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      fetchSlots(selectedDoctor);
    } else {
      setSlots({});
    }
  }, [selectedDoctor]);

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        User Dashboard
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Book Appointment
        </Button>
        <Select
          value={specializationFilter}
          onChange={(e) => setSpecializationFilter(e.target.value)}
          displayEmpty
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All Specializations</MenuItem>
          {uniqueSpecializations.map((spec, idx) => (
            <MenuItem key={idx} value={spec}>
              {spec}
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Book an Appointment</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Select Doctor</InputLabel>
            <Select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              label="Select Doctor"
            >
              {filteredDoctors.map((doc) => (
                <MenuItem key={doc._id} value={doc._id}>
                  {doc.name} - {doc.specialization}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ mt: 3 }}>
            <InputLabel>Select Slot</InputLabel>
            <Select
              value={slot || ''}
              onChange={(e) => setSlot(e.target.value)}
              label="Select Slot"
            >
              {Object.entries(slots).length === 0 ? (
                <MenuItem disabled>No available slots</MenuItem>
              ) : (
                Object.entries(slots).flatMap(([date, dateSlots]) => [
                  <ListSubheader key={`subheader-${date}`}>
                    {new Date(date).toDateString()}
                  </ListSubheader>,
                  ...dateSlots.map((s) => (
                    <MenuItem key={s._id} value={s._id}>
                      {new Date(s.start).toLocaleString()}
                    </MenuItem>
                  )),
                ])
              )}
            </Select>

          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleBook} variant="contained">
            Book
          </Button>
        </DialogActions>
      </Dialog>

      {successMsg && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMsg}
        </Alert>
      )}

      <Typography variant="h6" gutterBottom>
        Your Appointments
      </Typography>

      {appointments.length === 0 ? (
        <Typography color="text.secondary">No appointments found.</Typography>
      ) : (
        <List>
          {appointments.map((appt) => (
            <React.Fragment key={appt._id}>
              <ListItem
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <ListItemText
                  primary={`${appt.doctorId?.name} (${appt.doctorId?.specialization})`}
                  secondary={`Time: ${appt.slotId?.start
                    ? new Date(appt.slotId.start).toLocaleString()
                    : 'Not Scheduled'
                    }`}
                />
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => handleCancel(appt._id)}
                >
                  Cancel
                </Button>
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      )}
    </Container>
  );
}
