import React, { useEffect, useState } from 'react';
import {
    Paper,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    CircularProgress,
    TextField,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Select,
    MenuItem,
    InputLabel,
    FormControl,
    Fade,
    IconButton
} from '@mui/material';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';

const InteractiveBoards = () => {
    const [allBoards, setAllBoards] = useState([]);
    const [filteredBoards, setFilteredBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreatingBoard, setIsCreatingBoard] = useState(false);
    const [newBoardName, setNewBoardName] = useState('');
    const [availableGroups, setAvailableGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState('');
    const [currentUserName, setCurrentUserName] = useState('');

    useEffect(() => {
        const fetchInteractiveBoardsAndUserData = async () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setError('Токен не найден. Пожалуйста, войдите снова.');
                    setLoading(false);
                    return;
                }

                const userResponse = await axios.get('http://127.0.0.1:8000/api/users/me/', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                let userName = 'Неизвестный';
                let userGroups = [];

                if (userResponse.data) {
                    userName = userResponse.data.first_name || userResponse.data.username || 'Неизвестный';
                    setCurrentUserName(userName);
                    if (userResponse.data.my_groups && Array.isArray(userResponse.data.my_groups)) {
                        userGroups = userResponse.data.my_groups.map(group => ({
                            id: group.id,
                            name: group.name
                        }));
                        setAvailableGroups(userGroups);
                         console.log("Доступные группы пользователя (после маппинга):", userGroups);
                    } else {
                        setAvailableGroups([]);
                        console.log("У пользователя нет доступных групп (my_groups отсутствует или не является массивом).");
                    }
                } else {
                    setAvailableGroups([]);
                    setCurrentUserName(userName);
                     console.log("Не удалось загрузить данные пользователя.");
                }

                const boardsResponse = await axios.get('http://127.0.0.1:8000/api/interactive-boards/', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                 console.log("Данные досок с бэкенда:", boardsResponse.data);

                const boardsWithDetails = boardsResponse.data.map(board => {
                    const group = userGroups.find(g => String(g.id) === String(board.group));
                    console.log(`Обработка доски "${board.name}": board.group (строка) = "${String(board.group)}", group.id (строка) = "${group ? String(group.id) : 'N/A'}", найдена группа =`, group);


                    return {
                        ...board,
                        group_name: group ? group.name : 'Неизвестно', 
                        teacher_name: userName 
                    };
                });

                setAllBoards(boardsWithDetails);
                setFilteredBoards(boardsWithDetails);

                setLoading(false);
            } catch (err) {
                setError('Ошибка загрузки данных интерактивных досок или групп.');
                console.error('Ошибка:', err);
                setLoading(false);
            }
        };

        fetchInteractiveBoardsAndUserData();
    }, []);

    useEffect(() => {
        const filtered = allBoards.filter(board =>
            board.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (board.group_name && board.group_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (board.teacher_name && board.teacher_name.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        setFilteredBoards(filtered);
    }, [searchQuery, allBoards]);


    const handleCreateBoard = async () => {
        if (!newBoardName.trim()) {
            alert('Название доски не может быть пустым.');
            return;
        }
         if (!selectedGroupId) {
            alert('Выберите группу для доски.');
            return;
         }

        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.post(
                'http://127.0.0.1:8000/api/interactive-boards/',
                {
                    name: newBoardName.trim(),
                    group: selectedGroupId, 
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const selectedGroup = availableGroups.find(g => String(g.id) === String(response.data.group));

            const newBoard = {
                ...response.data,
                group_name: selectedGroup ? selectedGroup.name : 'Неизвестно',
                teacher_name: currentUserName 
            };

            setAllBoards(prevBoards => [newBoard, ...prevBoards]);

            setIsCreatingBoard(false);
            setNewBoardName('');
            setSelectedGroupId('');
            alert('Интерактивная доска успешно создана!');
        } catch (err) {
            console.error('Ошибка создания интерактивной доски:', err);
            if (err.response && err.response.data) {
                let errorMessage = 'Ошибка при создании интерактивной доски.';
                if (err.response.data.name) {
                     errorMessage = `Ошибка: ${err.response.data.name[0]}`;
                } else if (err.response.data.group) {
                     errorMessage = `Ошибка: ${err.response.data.group[0]}`;
                } else if (typeof err.response.data === 'string') {
                    errorMessage = `Ошибка: ${err.response.data}`;
                } else if (err.response.data.detail) { 
                    errorMessage = `Ошибка: ${err.response.data.detail}`;
                }
                alert(errorMessage);
            }
            else {
                alert('Ошибка при создании интерактивной доски.');
            }
        }
    };


    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Typography variant="h6" color="error">
                {error}
            </Typography>
        );
    }

    const mainColor = '#00D2C9'; 
    const lightColor = '#FFFFFF'; 
    const darkColor = '#00796b'; 
    const hoverColor = '#4dd0e1'; 

    return (
        <Fade in={true} timeout={500}>
             <Box mt={4} sx={{ maxWidth: 900, mx: 'auto', px: 2 }}>
                <Paper elevation={6} sx={{ p: 4, borderRadius: 3, backgroundColor: lightColor }}>
                    <Typography variant="h4" gutterBottom align="center" sx={{ color: darkColor, fontWeight: 'bold', mb: 4 }}>
                        Мои Интерактивные доски
                    </Typography>

                    <Box
                        display="flex"
                        gap={2}
                        mb={4}
                        flexDirection={{ xs: 'column', sm: 'row' }}
                        alignItems="center"
                    >
                        <TextField
                            label="Поиск по названию, группе или преподавателю"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            variant="outlined"
                            size="medium"
                            fullWidth
                             InputProps={{
                                endAdornment: (
                                    <IconButton edge="end">
                                        <SearchIcon sx={{ color: mainColor }} />
                                    </IconButton>
                                ),
                                style: { borderRadius: 8, backgroundColor: '#fff' }
                            }}
                            InputLabelProps={{ style: { color: darkColor } }}
                        />
                        <Button
                            variant="contained"
                            onClick={() => setIsCreatingBoard(true)}
                            startIcon={<AddIcon />}
                            fullWidth={false}
                            sx={{
                                backgroundColor: mainColor,
                                color: '#fff',
                                '&:hover': { backgroundColor: hoverColor },
                                borderRadius: 8,
                                minWidth: { xs: '100%', sm: '200px' },
                                py: 1.5,
                            }}
                        >
                            Создать доску
                        </Button>
                    </Box>

                    {filteredBoards.length > 0 ? (
                        <List sx={{ width: '100%' }}>
                            {filteredBoards.map((board) => (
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
                                        to={`/teacher-profile/board/${board.id}`}
                                        sx={{
                                            p: 2,
                                            backgroundColor: '#ffffff',
                                            borderLeft: `5px solid ${mainColor}`,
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
                                                    Преподаватель: <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: mainColor }}>{board.teacher_name || 'Неизвестно'}</Typography>
                                                </Typography>
                                            }
                                        />
                                         <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <IconButton
                                                component={Link}
                                                to={`/teacher-profile/board/${board.id}`}
                                                edge="end"
                                                aria-label="view"
                                                sx={{ color: mainColor }}
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </Box>
                                    </ListItem>
                                </Paper>
                            ))}
                        </List>
                    ) : (
                        <Typography variant="h6" color="textSecondary" align="center" sx={{ mt: 4 }}>
                            {searchQuery ? 'По вашему запросу ничего не найдено.' : 'Нет доступных интерактивных досок.'}
                        </Typography>
                    )}
                </Paper>

                <Dialog open={isCreatingBoard} onClose={() => setIsCreatingBoard(false)}>
                    <DialogTitle sx={{ backgroundColor: mainColor, color: '#fff' }}>Создание новой интерактивной доски</DialogTitle>
                    <DialogContent sx={{ pt: 2 }}>
                        <TextField
                            autoFocus
                            margin="dense"
                            label="Название доски"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={newBoardName}
                            onChange={(e) => setNewBoardName(e.target.value)}
                            sx={{ mb: 2 }}
                        />
                        <FormControl fullWidth variant="outlined">
                            <InputLabel>Выберите группу</InputLabel>
                            <Select
                                value={selectedGroupId}
                                onChange={(e) => setSelectedGroupId(e.target.value)}
                                label="Выберите группу"
                            >
                                <MenuItem value="">
                                    <em>Не выбрано</em>
                                </MenuItem>
                                {availableGroups.length > 0 ? (
                                     availableGroups.map((group) => (
                                        <MenuItem key={group.id} value={group.id}>
                                            {group.name}
                                        </MenuItem>
                                     ))
                                ) : (
                                     <MenuItem value="" disabled>
                                          Нет доступных групп
                                     </MenuItem>
                                )}
                            </Select>
                        </FormControl>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setIsCreatingBoard(false)} color="secondary">Отмена</Button>
                        <Button
                            onClick={handleCreateBoard}
                            variant="contained"
                            sx={{
                                backgroundColor: mainColor,
                                color: '#fff',
                                '&:hover': { backgroundColor: hoverColor },
                            }}
                        >
                            Создать
                        </Button>
                    </DialogActions>
                </Dialog>

            </Box>
        </Fade>
    );
};

export default InteractiveBoards;