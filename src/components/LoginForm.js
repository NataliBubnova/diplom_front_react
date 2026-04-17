import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
        const response = await axios.post('http://127.0.0.1:8000/api/users/login/', formData);
        console.log('Ответ сервера:', response.data);

        const { access, refresh } = response.data;
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);

        const userResponse = await axios.get('http://127.0.0.1:8000/api/users/me/', {
            headers: { Authorization: `Bearer ${access}` },
        });

        const { role } = userResponse.data;


        if (role === 'student') {
            navigate('/student-profile');
        } else if (role === 'teacher') {
            navigate('/teacher-profile');
        }
    } catch (err) {
        setError('Неверный email или пароль');
        console.error('Ошибка входа:', err);
    }
};

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage:
            "url(https://avatars.mds.yandex.net/i?id=730f9ba5dcd94715a5723cf08b2ca2f871fb6b45-3562367-images-thumbs&n=13)",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'blur(5px)',
          zIndex: -1,
        }}
      />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: { xs: '100%', sm: 400 },
            backgroundColor: '#ffffff',
            padding: { xs: 2, sm: 4 },
            borderRadius: { xs: 1, sm: 3 },
            boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Typography
            variant="h4"
            sx={{
              mb: { xs: 2, sm: 3 },
              fontWeight: 600,
              color: '#333',
              textAlign: 'center',
              fontSize: { xs: '1.5rem', sm: '2rem' },
            }}
          >
            Вход
          </Typography>
          {error && (
            <Typography variant="body1" color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          <form onSubmit={handleLogin}>
            <TextField
              label="Email"
              type="email"
              name="email"
              fullWidth
              value={formData.email}
              onChange={handleChange}
              required
              size="small"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#00796b',
                  },
                  '&:hover fieldset': {
                    borderColor: '#004d40',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#00796b',
                  },
                },
              }}
            />
            <TextField
              label="Пароль"
              type="password"
              name="password"
              fullWidth
              value={formData.password}
              onChange={handleChange}
              required
              size="small"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#00796b',
                  },
                  '&:hover fieldset': {
                    borderColor: '#004d40',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#00796b',
                  },
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{
                mt: { xs: 2, sm: 3 },
                borderRadius: 50,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                padding: '10px 20px',
                backgroundColor: '#00D2C9',
                '&:hover': {
                  backgroundColor: '#00AFA7',
                },
              }}
            >
              Войти
            </Button>
          </form>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate('/register')}
              sx={{
                color: '#00D2C9',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.875rem', sm: '1rem' },
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              Нет аккаунта? Зарегистрироваться
            </Link>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default LoginForm;