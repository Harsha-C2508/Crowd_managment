import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Alert } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/api';
import { clearPersistedSite } from '../hooks/useSites';
import OutlinedInput from '../components/common/OutlinedInput';
import bgImage from '../assets/5a978a38ed459cd12ec0cf0338a6951b7e0f8575.png';
import headerBg from '../assets/Clip path group.png';
import logo from '../assets/Kloudspot_Horizontal-Black 1.png';
import '../styles/Login.css';

export default function Login() {
  const navigate = useNavigate();
  const { setToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const data = await login(email, password);
      clearPersistedSite();
      setToken(data.token);
      navigate('/overview');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ backgroundImage: `url(${bgImage})` }}>
      <div className="login-overlay" />

      <div className="login-content">
        <div className="login-welcome">
          <h1>
            Welcome to the
            <br />
            Crowd Management System
          </h1>
        </div>

        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <div className="login-card-header" style={{ backgroundImage: `url(${headerBg})` }}>
            <img src={logo} alt="Kloudspot" className="login-logo" />
          </div>

          <div className="login-card-body">
            <OutlinedInput
              label="Log In"
              required
              value={email}
              onChange={setEmail}
              autoComplete="username"
            />

            <OutlinedInput
              label="Password"
              required
              isPassword
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />

            {error && (
              <Alert
                icon={<IconAlertCircle size={16} />}
                color="red"
                variant="light"
                py="xs"
              >
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              loading={loading}
              styles={{
                root: {
                  height: 42,
                  borderRadius: 8,
                  padding: '10px 20px',
                  backgroundColor: '#009490',
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: "'IBM Plex Sans', sans-serif",
                },
              }}
            >
              Login
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
