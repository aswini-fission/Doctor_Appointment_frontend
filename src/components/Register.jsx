import React, { useState } from 'react';
import api from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/register', { name, email, password });
    alert("Registered! Please login.");
    window.location.href = "/login";
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h3>Register</h3>
      <form onSubmit={submit}>
        <input className="form-control mb-2" placeholder="Name" onChange={e => setName(e.target.value)} />
        <input className="form-control mb-2" placeholder="Email" onChange={e => setEmail(e.target.value)} />
        <input className="form-control mb-2" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
        <button className="btn btn-primary w-100">Register</button>
      </form>
    </div>
  );
}
