import React, { useEffect, useState } from 'react';
import {
    Paper,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    CircularProgress,
    Fade,
} from '@mui/material';
import axios from 'axios';
import { Link } from 'react-router-dom';

const StudentInteractiveBoards = () => {
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [contentVisible, setContentVisible] = useState(false);

    useEffect(() => {
        const fetchInteractiveBoards = async () => {
            setLoading(true);

            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setError('Токен не найден. Пожалуйста, войдите снова.');
                    setLoading(false);
                    setContentVisible(false);
                    return;
                }

                const response = await axios.get('http://127.0.0.1:8000/api/interactive-boards/', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setBoards(response.data);
                setError('');
                setLoading(false);
                setContentVisible(true);

            } catch (err) {
                setError('Ошибка загрузки данных интерактивных досок.');
                console.error('Ошибка:', err);
                setBoards([]);
                setLoading(false);
                setContentVisible(false);
            }
        };

        fetchInteractiveBoards();
    }, []); 

    const mainColor = '#0000CC';
    const lightColor = '#FFFFFF';
    const darkColor = '#000080';
    const veryLightBlue = '#e6e6ff';

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                <CircularProgress sx={{ color: mainColor }}/>
            </Box>
        );
    }

    if (error) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                 <Typography variant="h6" color="error">
                    {error}
                </Typography>
            </Box>
        );
    }

    return (
        <Fade in={contentVisible} timeout={500}>
             <Box mt={4} sx={{ maxWidth: 900, mx: 'auto', px: 2 }}>
                 <Paper elevation={6} sx={{ p: 4, borderRadius: 3, backgroundColor: lightColor }}>
                    <Typography variant="h4" gutterBottom align="center" sx={{ color: darkColor, fontWeight: 'bold', mb: 4 }}>
                        Мои Интерактивные доски 
                    </Typography>

                    {boards.length > 0 ? (
                        <List sx={{ width: '100%' }}>
                            {boards.map((board) => (
                                <Paper
                                    key={board.id}
                                    elevation={3}
                                    sx={{
                                        mb: 2,
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                                        '&:hover': {
                                            transform: 'translateY(-5px)',
                                            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                                        },
                                    }}
                                >
                                    <ListItem
                                        component={Link}
                                        to={`/student-profile/board/${board.id}`}
                                        sx={{
                                            p: 2,
                                            backgroundColor: '#ffffff',
                                            borderLeft: `5px solid ${mainColor}`, 
                                            '&:hover': {
                                                 backgroundColor: veryLightBlue, 
                                            },
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Typography variant="h6" sx={{ color: darkColor, fontWeight: 'medium' }}>
                                                    {board.name} 
                                                </Typography>
                                            }
                                            secondary={
                                                <Typography variant="body2" color="textSecondary">
                                                    Группа: <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: mainColor }}>{board.group || 'Неизвестно'}</Typography>,
                                                    Преподаватель: <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: mainColor }}>{board.teacher || 'Неизвестно'}</Typography>
                                                </Typography>
                                            }
                                        />
                                    </ListItem>
                                </Paper>
                            ))}
                        </List>
                    ) : (
                        <Typography variant="h6" color="textSecondary" align="center" sx={{ mt: 4 }}>
                            Нет доступных интерактивных досок. 
                        </Typography>
                    )}
                </Paper>
            </Box>
        </Fade>
    );
};

export default StudentInteractiveBoards;