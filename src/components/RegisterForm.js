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

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    role: '', 
    first_name: '',
    last_name: '',
    middle_name: '',
    email: '',
    password: '',
    years_of_study: '', 
    institute: '', 
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
        let response = null;

        if(formData.role == 'teacher'){
            const user = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                middle_name: formData.middle_name,
                role: 'teacher',
                email: formData.email,
                password: formData.password
            };

            response = await axios.post('http://127.0.0.1:8000/api/users/', user);
        }
        else {
            response = await axios.post('http://127.0.0.1:8000/api/users/', formData);
        }

        const us = {
            email: formData.email,
            password: formData.password
        };
        console.log("us", us);
        const userLogin = await axios.post('http://127.0.0.1:8000/api/users/login/', us);

        const {access, refresh} = userLogin.data;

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
        setError('Ошибка регистрации. Проверьте введенные данные.');
        console.error('Ошибка регистрации:', err);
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
            Регистрация
          </Typography>
          {error && (
            <Typography variant="body1" color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          <form onSubmit={handleRegister}>
            <TextField
              label="Введите роль (teacher/student)"
              name="role"
              fullWidth
              value={formData.role}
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
              label="Фамилия"
              name="last_name"
              fullWidth
              value={formData.last_name}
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
              label="Имя"
              name="first_name"
              fullWidth
              value={formData.first_name}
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
              label="Отчество"
              name="middle_name"
              fullWidth
              value={formData.middle_name}
              onChange={handleChange}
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
            {formData.role.toLowerCase() === 'student' && (
              <>
                <TextField
                  label="Срок обучения"
                  name="years_of_study"
                  type="number"
                  fullWidth
                  value={formData.years_of_study}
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
                label="Институт"
                name="institute"
                fullWidth
                value={formData.institute}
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
              </>
            )}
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
              Создать аккаунт
            </Button>
          </form>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate('/login')}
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
              Уже есть аккаунт? Войти
            </Link>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default RegisterForm;