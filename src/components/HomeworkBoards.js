import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
    Paper,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Button,
    TextField,
    IconButton,
    Divider,
    Card,
    CardContent,
    CardActions,
    CircularProgress,
    Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
}
    from '@mui/material';
import axios from 'axios';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import moment from 'moment';

const PRIMARY_COLOR = '#00D2C9';
const PRIMARY_COLOR_LIGHT = '#64E8E4';
const PRIMARY_COLOR_DARK = '#00B2B1';
const SECONDARY_BG_COLOR = '#F5F5F5';
const BORDER_COLOR = '#E0E0E0';

const HomeworkBoards = ({ boards: initialBoards, currentUserEmail, onDataUpdated }) => {
     const [boards, setBoards] = useState(initialBoards);
    const [openChatDialog, setOpenChatDialog] = useState(false);
    const [selectedColumn, setSelectedColumn] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const [newBoardName, setNewBoardName] = useState('');
    const [selectedGroupId, setSelectedGroupId] = useState('');

    const [broadcastOpen, setBroadcastOpen] = useState(false);
    const [broadcastBoardId, setBroadcastBoardId] = useState(null);
    const [broadcastMessage, setBroadcastMessage] = useState('');
    const [broadcastFile, setBroadcastFile] = useState(null);
    const [broadcastFileName, setBroadcastFileName] = useState('');
    const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);
    const [isCreatingBoard, setIsCreatingBoard] = useState(false);
    const [availableGroups, setAvailableGroups] = useState([]);


    const [searchTerm, setSearchTerm] = useState('');

    const messagesEndRef = useRef(null);

     useEffect(() => {
        setBoards(initialBoards);
    }, [initialBoards]);


    const filteredBoards = useMemo(() => {
        if (!searchTerm) {
            return boards;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return boards.filter(board =>
            board.name.toLowerCase().includes(lowerCaseSearchTerm) ||
            board.group.name.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [boards, searchTerm]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (openChatDialog) {
            const timer = setTimeout(scrollToBottom, 100);
            return () => clearTimeout(timer);
        }

        const fetchInteractiveBoardsAndUserData = async () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    return;
                }

                const userResponse = await axios.get('http://127.0.0.1:8000/api/users/me/', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                let userName = 'Неизвестный';
                let userGroups = [];

                if (userResponse.data) {
                    userName = userResponse.data.first_name || userResponse.data.username || 'Неизвестный';
                    if (userResponse.data.my_groups && Array.isArray(userResponse.data.my_groups)) {
                        userGroups = userResponse.data.my_groups.map(group => ({
                            id: group.id,
                            name: group.name
                        }));
                        setAvailableGroups(userGroups);
                         console.log("Доступные группы пользователя (после маппинга):", userGroups); // Лог после маппинга
                    } else {
                        setAvailableGroups([]);
                        console.log("У пользователя нет доступных групп (my_groups отсутствует или не является массивом).");
                    }
                } else {
                    setAvailableGroups([]);
                }
            } catch (err) {
                console.error('Ошибка:', err);
            }
        };

        fetchInteractiveBoardsAndUserData();
    }, [openChatDialog, selectedColumn?.messages.length]);


    const handleOpenChatDialog = (column) => {
        setSelectedColumn(column);
        setOpenChatDialog(true);
    };

    const handleCloseChatDialog = () => {
        setOpenChatDialog(false);
        setSelectedColumn(null);
        setNewMessage('');
        setFile(null);
        setFileName('');
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() && !file) {
            alert('Введите текст сообщения или прикрепите файл.');
            return;
        }
        if (isSendingMessage) return;

        setIsSendingMessage(true);

        const formData = new FormData();
        formData.append('column', selectedColumn.id);
        formData.append('text', newMessage);
        if (file) {
            formData.append('file', file);
        }

        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.post('http://127.0.0.1:8000/api/messages/', formData, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const sentMessage = response.data;

             setBoards(prevBoards =>
                prevBoards.map(board => ({
                    ...board,
                    columns: board.columns.map(column =>
                        column.id === selectedColumn.id
                            ? { ...column, messages: [...column.messages, sentMessage] }
                            : column
                    ),
                }))
            );

             setSelectedColumn(prev => ({
                 ...prev,
                 messages: [...prev.messages, sentMessage]
             }));


            setNewMessage('');
            setFile(null);
            setFileName('');

             scrollToBottom();


        } catch (error) {
            console.error('Ошибка отправки сообщения:', error);
            alert('Не удалось отправить сообщение. Проверьте консоль.');
             if (error.response) {
                console.error("Response data:", error.response.data);
                console.error("Response status:", error.response.status);
            }
        } finally {
            setIsSendingMessage(false);
        }
    };

    const handleOpenBroadcastForm = (boardId) => {
        setBroadcastBoardId(boardId);
        setBroadcastOpen(true);
    };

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
            'http://127.0.0.1:8000/api/boards/',
            {
                name: newBoardName.trim(),
                group: selectedGroupId,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        const selectedGroup = availableGroups.find(g => String(g.id) === String(response.data.group));

        setIsCreatingBoard(false);
        setNewBoardName('');
        setSelectedGroupId('');

        alert('Доска успешно создана!');
    } catch (err) {
        console.error('Ошибка при создании доски:', err);

        let errorMessage = 'Ошибка при создании доски';

        if (err.response?.data) {
            if (err.response.data.name) {
                errorMessage = `Ошибка: ${err.response.data.name[0]}`;
            } else if (err.response.data.group) {
                errorMessage = `Ошибка: ${err.response.data.group[0]}`;
            } else if (err.response.data.detail) {
                errorMessage = `Ошибка: ${err.response.data.detail}`;
            } else if (typeof err.response.data === 'string') {
                errorMessage = `Ошибка: ${err.response.data}`;
            }
        }

        alert(errorMessage);
    }
};

    const handleCloseBroadcastForm = () => {
        setBroadcastBoardId(null);
        setBroadcastMessage('');
        setBroadcastFile(null);
        setBroadcastFileName('');
        setBroadcastOpen(false);
    };

    const handleSendBroadcastMessage = async () => {
        if (!broadcastMessage.trim() && !broadcastFile) {
            alert('Введите текст сообщения или прикрепите файл.');
            return;
        }
        if (isSendingBroadcast) return;

        setIsSendingBroadcast(true);

        const formData = new FormData();
        formData.append('board', broadcastBoardId);
        formData.append('text', broadcastMessage);
        if (broadcastFile) {
            formData.append('file', broadcastFile);
        }

        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.post('http://127.0.0.1:8000/api/messages/broadcast/', formData, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const broadcastSentMessage = response.data;

            setBoards(prevBoards =>
                prevBoards.map(board =>
                    board.id === broadcastBoardId
                        ? {
                              ...board,
                              columns: board.columns.map(column => ({
                                  ...column,
                                  messages: [...column.messages, broadcastSentMessage],
                              })),
                          }
                        : board
                )
            );


            alert('Сообщение успешно отправлено всем студентам доски.');
            handleCloseBroadcastForm();

        } catch (error) {
            console.error('Ошибка отправки broadcast-сообщения:', error);
            alert('Не удалось отправить broadcast-сообщение. Проверьте консоль.');
             if (error.response) {
                console.error("Response data:", error.response.data);
                console.error("Response status:", error.response.status);
            }
        } finally {
            setIsSendingBroadcast(false);
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setFile(file);
        setFileName(file ? file.name : '');
    };

    const handleBroadcastFileChange = (event) => {
        const file = event.target.files[0];
        setBroadcastFile(file);
        setBroadcastFileName(file ? file.name : '');
    };


    return (
        <Box mt={4}>
    <Box mb={4} display="flex" alignItems="center" gap={2}>
        <TextField
            label="Поиск по названию доски или группы"
            variant="outlined"
            fullWidth
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{
                '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                        borderColor: PRIMARY_COLOR,
                    },
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                },
                '& .MuiInputLabel-root': {
                    '&.Mui-focused': {
                        color: PRIMARY_COLOR,
                    },
                },
            }}
        />


        <Button
            variant="contained"
            onClick={() => setIsCreatingBoard(true)}
            sx={{
                bgcolor: PRIMARY_COLOR,
                '&:hover': { bgcolor: PRIMARY_COLOR_DARK },
                borderRadius: '25px',
                px: 3,
                textTransform: 'none',
                fontWeight: 'bold',
                whiteSpace: 'nowrap',
            }}
            startIcon={<AddCircleOutlineIcon />}
        >
            Создать
        </Button>
    </Box>
            {filteredBoards.length > 0 ? (
                filteredBoards.map((board) => (
                    <Card key={board.id} elevation={6} sx={{ mb: 4, borderRadius: '12px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
                        <CardContent>
                            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                                {board.name} ({board.group.name})
                            </Typography>
                            <Box mb={2}>
                                <Button
                                    variant="contained"
                                    sx={{ bgcolor: PRIMARY_COLOR, '&:hover': { bgcolor: PRIMARY_COLOR_DARK }, borderRadius: '25px', px: 3, textTransform: 'none', fontWeight: 'bold' }}
                                    onClick={() => handleOpenBroadcastForm(board.id)}
                                    startIcon={<AddCircleOutlineIcon />}
                                    disabled={isSendingBroadcast}
                                >
                                    {isSendingBroadcast ? <CircularProgress size={20} color="inherit" /> : 'Отправить сообщение всем'}
                                </Button>
                            </Box>

                            <Divider sx={{ my: 2, borderColor: BORDER_COLOR }} />

                            <Typography variant="h6" gutterBottom>
                                Переписки со студентами:
                            </Typography>
                            <List sx={{ p: 0 }}>
                                {board.columns.length > 0 ? (
                                    board.columns.map((column) => (
                                        <ListItem
                                            key={column.id}
                                            button
                                            onClick={() => handleOpenChatDialog(column)}
                                            divider
                                            sx={{ '&:hover': { bgcolor: SECONDARY_BG_COLOR }, px: 2, py: 1.5 }}
                                        >
                                            <ListItemText
                                                primary={`${column.student.first_name} ${column.student.last_name}`}
                                                secondary={`Сообщений: ${column.messages.length}`}
                                                primaryTypographyProps={{ fontWeight: 'medium' }}
                                                secondaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                                            />
                                        </ListItem>
                                    ))
                                ) : (
                                    <Typography variant="body2" color="textSecondary" sx={{ px: 2 }}>
                                        Нет переписок для этой доски.
                                    </Typography>
                                )}
                            </List>
                        </CardContent>
                    </Card>
                ))
            ) : (
                <Typography variant="h6" color="textSecondary" textAlign="center">
                    {searchTerm ? 'Ничего не найдено по вашему запросу.' : 'Нет досок с домашними заданиями.'}
                </Typography>
            )}
            <Dialog open={openChatDialog} onClose={handleCloseChatDialog} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '12px', display: 'flex', flexDirection: 'column', height: '80vh' } }}>
                 <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${BORDER_COLOR}`, flexShrink: 0 }}> {/* flexShrink: 0 чтобы не сжимался */}
                    <Box sx={{ flexGrow: 1, pr: 4 }}>
                         Переписка с{' '}
                        <Typography component="span" variant="h6" sx={{ fontWeight: 'bold', color: PRIMARY_COLOR }}>
                            {selectedColumn?.student.first_name} {selectedColumn?.student.last_name}
                        </Typography>
                    </Box>
                     <IconButton
                        aria-label="close"
                        onClick={handleCloseChatDialog}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{
                    p: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    bgcolor: '#F9F9F9',
                    pr: 2,
                    pl: 2, 
                }}>
                    {selectedColumn?.messages.length > 0 ? (
                        selectedColumn.messages.map((message) => {
                            const isMyMessage = message.sender && message.sender.email === currentUserEmail;
                            return (
                                <Box
                                    key={message.id}
                                    sx={{
                                        display: 'flex',
                                        justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
                                        mb: 1,
                                        width: '100%',
                                         ...(isMyMessage && { ml: 1 }), // Небольшой отступ слева для своих сообщений
                                         ...(!isMyMessage && { mr: 1 }), // Небольшой отступ справа для сообщений преподавателя
                                    }}
                                >
                                    <Box
                                        sx={{
                                            bgcolor: isMyMessage ? PRIMARY_COLOR_LIGHT : SECONDARY_BG_COLOR,
                                            color: isMyMessage ? 'black' : 'text.primary',
                                            borderRadius: isMyMessage ? '10px 10px 0 10px' : '10px 10px 10px 0',
                                            p: 1.5,
                                            maxWidth: '75%',
                                            wordBreak: 'break-word',
                                            overflowWrap: 'break-word', 
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                                            position: 'relative', 
                                        }}
                                    >
                                        {!isMyMessage && message.sender && (
                                             <Typography variant="caption" display="block" gutterBottom sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                                                {`${message.sender.first_name || ''} ${message.sender.last_name || ''}`}
                                            </Typography>
                                        )}

                                        <Typography variant="body1">
                                            {message.text}
                                        </Typography>
                                        {message.file && (
                                            <Typography variant="body2" sx={{ mt: 1 }}>
                                                <a
                                                    href={message.file}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ color: isMyMessage ? 'rgba(0, 0, 0, 0.7)' : PRIMARY_COLOR, textDecoration: 'underline' }}
                                                >
                                                    Прикрепленный файл
                                                </a>
                                            </Typography>
                                        )}
                                        <Typography variant="caption" display="block" sx={{ mt: 0.5, color: 'text.secondary', textAlign: 'right' }}>
                                            {message.timestamp ? moment(message.timestamp).format('HH:mm') : ''} 
                                        </Typography>
                                    </Box>
                                </Box>
                            );
                        })
                    ) : (
                        <Typography variant="body2" color="textSecondary" sx={{ p: 2, textAlign: 'center', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Нет сообщений</Typography>
                    )}
                    <div ref={messagesEndRef} />
                </DialogContent>
                <Box sx={{ p: 1.5, borderTop: `1px solid ${BORDER_COLOR}`, display: 'flex', alignItems: 'flex-end', gap: 1, flexShrink: 0, bgcolor: '#F9F9F9' }}>
                    {fileName && (
                        <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: SECONDARY_BG_COLOR, p: 1, borderRadius: '4px', width: '100%' }}>
                            <Typography variant="body2">{fileName}</Typography>
                            <IconButton size="small" onClick={() => { setFile(null); setFileName(''); }}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    )}
                    <input
                        accept="/*"
                        id="chat-file-upload"
                        type="file"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                    <label htmlFor="chat-file-upload">
                        <IconButton component="span" sx={{ p: '8px' }}>
                            <AttachFileIcon />
                        </IconButton>
                    </label>
                     <TextField
                        label="Сообщение"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        fullWidth
                        multiline
                        rows={1}
                        maxRows={4}
                        variant="outlined" 
                        sx={{
                             flexGrow: 1,
                             '& .MuiOutlinedInput-root': {
                                '& fieldset': { border: 'none' },
                                '&:hover fieldset': { border: 'none' },
                                '&.Mui-focused fieldset': { border: 'none' },
                                 borderRadius: '25px', 
                                 bgcolor: 'white', 
                                 padding: '8px 16px',
                                 alignItems: 'center',
                             },
                            '& .MuiInputBase-input': {
                                 padding: 0,
                            },
                            '& .MuiInputLabel-root': {
                                 transform: 'translate(14px, 10px) scale(1)',
                                '&.MuiInputLabel-shrink': {
                                     transform: 'translate(14px, -9px) scale(0.75)',
                                },
                                '&.Mui-focused': {
                                    color: PRIMARY_COLOR,
                                },
                            },
                        }}
                    />
                     <Button
                        variant="contained"
                        onClick={handleSendMessage}
                         sx={{
                            bgcolor: PRIMARY_COLOR,
                            '&:hover': { bgcolor: PRIMARY_COLOR_DARK },
                            borderRadius: '50%', 
                            width: '48px', 
                            height: '48px', 
                            minWidth: 'auto', 
                            p: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                             ml: 1,
                        }}
                        disabled={isSendingMessage || (!newMessage.trim() && !file)}
                    >
                         {isSendingMessage ? <CircularProgress size={24} color="inherit" /> : <SendIcon sx={{ fontSize: '24px' }} />}
                    </Button>
                </Box>
            </Dialog>
            <Dialog open={broadcastOpen} onClose={handleCloseBroadcastForm} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '12px' } }}>
                <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${BORDER_COLOR}` }}>
                    Отправка сообщения всем студентам доски
                     <IconButton
                        aria-label="close"
                        onClick={handleCloseBroadcastForm}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                     <TextField
                        label="Сообщение"
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        fullWidth
                        multiline
                        rows={4}
                        sx={{
                            mb: 2,
                             '& .MuiOutlinedInput-root': {
                                '&.Mui-focused fieldset': {
                                    borderColor: PRIMARY_COLOR,
                                },
                                 borderRadius: '8px',
                                 bgcolor: 'white',
                            },
                             '& .MuiInputLabel-root': {
                                '&.Mui-focused': {
                                    color: PRIMARY_COLOR,
                                },
                            },
                        }}
                    />
                    {broadcastFileName && (
                        <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: SECONDARY_BG_COLOR, p: 1, borderRadius: '4px' }}>
                            <Typography variant="body2">{broadcastFileName}</Typography>
                            <IconButton size="small" onClick={() => { setBroadcastFile(null); setBroadcastFileName(''); }}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    )}
                    <input
                        accept="/*"
                        id="broadcast-file-upload"
                        type="file"
                        onChange={handleBroadcastFileChange}
                        style={{ display: 'none' }}
                    />
                    <label htmlFor="broadcast-file-upload">
                        <Button component="span" startIcon={<AttachFileIcon />}>
                            Прикрепить файл
                        </Button>
                    </label>
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: `1px solid ${BORDER_COLOR}` }}>
                    <Button onClick={handleCloseBroadcastForm}>Отмена</Button>
                    <Button
                        variant="contained"
                        onClick={handleSendBroadcastMessage}
                         sx={{ bgcolor: PRIMARY_COLOR, '&:hover': { bgcolor: PRIMARY_COLOR_DARK }, textTransform: 'none', fontWeight: 'bold' }}
                         disabled={isSendingBroadcast || (!broadcastMessage.trim() && !broadcastFile)}
                         endIcon={isSendingBroadcast ? <CircularProgress size={16} color="inherit" /> : null}
                    >
                        {isSendingBroadcast ? 'Отправка...' : 'Отправить'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={isCreatingBoard} onClose={() => setIsCreatingBoard(false)}>
        <DialogTitle>Создание новой доски</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Название доски"
            fullWidth
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Выберите группу</InputLabel>
            <Select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              label="Выберите группу"
            >
              {availableGroups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsCreatingBoard(false)}>Отмена</Button>
          <Button onClick={handleCreateBoard} color="primary" variant="contained">
            Создать
          </Button>
        </DialogActions>
      </Dialog>
        </Box>
    );
};

export default HomeworkBoards;