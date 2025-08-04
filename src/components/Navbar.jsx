// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import api from '../services/api'; // ✅ make sure this points to your axios instance

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  const [user, setUser] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // ✅ Fetch user profile from backend /profile route
  useEffect(() => {
    if (isLoggedIn) {
      api.get('/profile')
        .then(response => setUser(response.data))
        .catch(err => {
          console.error('Failed to load profile', err);
          logout(); // logout if token invalid
        });
    }
  }, [isLoggedIn]);

  const userName = user?.name || '';
  const firstLetter = userName.charAt(0).toUpperCase();

  return (
    <AppBar position="static" color="default">
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography variant="h6">Hospital Management System</Typography>

        {isLoggedIn && user && (
          <Box>
            <IconButton onClick={handleMenuOpen} size="small">
              <Avatar sx={{ bgcolor: 'primary.main' }}>{firstLetter}</Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem disabled>Hi, {userName}</MenuItem>
              <MenuItem disabled>Role: {user.role}</MenuItem>
              <MenuItem onClick={() => { handleMenuClose(); logout(); }} sx={{ color: 'red' }}>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
