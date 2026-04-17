import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
    Paper,
    Box,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    Button,
    TextField,
    IconButton,
    CircularProgress,
    Divider,
    useMediaQuery,
    useTheme,
    InputAdornment,
} from '@mui/material';
import axios from 'axios';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import SubjectIcon from '@mui/icons-material/Subject';
import GroupIcon from '@mui/icons-material/Group';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import moment from 'moment';

const PRIMARY_COLOR = '#0000CC';
const PRIMARY_COLOR_LIGHT = '#E0E0FF';
const PRIMARY_COLOR_DARK = '#000099';
const SECONDARY_BG_COLOR = '#F5F5F5';
const BORDER_COLOR = '#D0D0D0';
const CHAT_BG_COLOR = '#F9F9F9';
const HEADER_COLOR_SUBDUED = '#555';


const StudentHW = () => {
    const [columns, setColumns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedColumn, setSelectedColumn] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const [currentUserEmail, setCurrentUserEmail] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const messagesEndRef = useRef(null);
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                 const token = localStorage.getItem('access_token');
                if (!token) {
                    console.error('Токен не найден.');
                    return;
                }
                 const userResponse = await axios.get('http://127.0.0.1:8000/api/users/me/', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setCurrentUserEmail(userResponse.data.email);
            } catch (error) {
                console.error('Ошибка загрузки данных пользователя:', error);
                setCurrentUserEmail(null);
            }
        };
        fetchUserData();
    }, []);

    useEffect(() => {
        const fetchColumns = async () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setError('Токен не найден.');
                    setLoading(false);
                    return;
                }

                const response = await axios.get('http://127.0.0.1:8000/api/columns/', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                console.log('Данные колонок с сервера:', response.data);

                if (!Array.isArray(response.data)) {
                    setError('Некорректные данные с сервера.');
                    setLoading(false);
                    return;
                }

                const columnsWithMessagesArray = response.data.map(column => ({
                    ...column,
                    messages: Array.isArray(column.messages) ? column.messages : []
                }));

                setColumns(columnsWithMessagesArray);
                setLoading(false);
            } catch (err) {
                console.error('Ошибка загрузки данных колонок:', err);
                setError('Ошибка загрузки данных.');
                setLoading(false);
            }
        };

        fetchColumns();
    }, []);

    useEffect(() => {
        if (openDialog) {
            const timer = setTimeout(scrollToBottom, 100);
            return () => clearTimeout(timer);
        }
    }, [openDialog, selectedColumn?.messages.length]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const openChatDialog = (column) => {
        setSelectedColumn(column);
        setOpenDialog(true);
    };

    const closeChatDialog = () => {
        setOpenDialog(false);
        setSelectedColumn(null);
        setNewMessage('');
        setFile(null);
        setFileName('');
    };

    const sendMessage = async () => {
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

             setSelectedColumn(prev => ({
                 ...prev,
                 messages: [...(prev.messages || []), sentMessage]
             }));

            setColumns(prevColumns =>
                prevColumns.map(column =>
                    column.id === selectedColumn.id
                        ? { ...column, messages: [...(column.messages || []), sentMessage] }
                        : column
                )
            );

            setNewMessage('');
            setFile(null);
            setFileName('');
            scrollToBottom();

        } catch (error) {
            console.error('Ошибка отправки сообщения:', error);
             if (error.response && error.response.data) {
                 let errorMessages = [];
                 if (error.response.data.detail) {
                     errorMessages.push(error.response.data.detail);
                 }
                 if (typeof error.response.data === 'object') {
                     Object.keys(error.response.data).forEach(key => {
                         if (Array.isArray(error.response.data[key])) {
                              errorMessages.push(`${key}: ${error.response.data[key].join(' ')}`);
                         } else if (typeof error.response.data[key] === 'string') {
                              errorMessages.push(`${key}: ${error.response.data[key]}`);
                         }
                     });
                 }
                 const serverErrors = errorMessages.length > 0 ? errorMessages.join('\n') : 'Неизвестная ошибка с сервера.';
                 alert(`Не удалось отправить сообщение:\n${serverErrors}`);
             } else {
                 alert('Не удалось отправить сообщение. Попробуйте позже.');
             }
        } finally {
            setIsSendingMessage(false);
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setFile(file);
        setFileName(file ? file.name : '');
    };

    const filteredColumns = useMemo(() => {
        if (!searchTerm) {
            return columns;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return columns.filter(column =>
             column.board?.name?.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [columns, searchTerm]);


    return (
        <Box mt={4}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: HEADER_COLOR_SUBDUED, textAlign: 'center', mb: 4 }}>
                Мои Задания
            </Typography>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
                <TextField
                    label="Поиск по предмету"
                    variant="outlined"
                    fullWidth={isSmallScreen}
                    sx={{
                        maxWidth: 600,
                         minWidth: isSmallScreen ? 'auto' : 300,
                         width: '100%',
                         '& .MuiOutlinedInput-root': {
                            borderRadius: '4px',
                             '& fieldset': {
                                borderColor: BORDER_COLOR,
                             },
                             '&:hover fieldset': {
                                borderColor: PRIMARY_COLOR,
                             },
                             '&.Mui-focused fieldset': {
                                borderColor: PRIMARY_COLOR,
                                borderWidth: '2px',
                             },
                             bgcolor: 'white',
                         },
                         '& .MuiInputLabel-root': {
                             '&.Mui-focused': {
                                 color: PRIMARY_COLOR,
                             },
                         }
                    }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>


            {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                    <CircularProgress sx={{ color: PRIMARY_COLOR }} />
                </Box>
            ) : error ? (
                <Typography variant="h6" color="error" textAlign="center">
                    {error}
                </Typography>
            ) : filteredColumns.length > 0 ? (
                 <Paper elevation={3} sx={{
                    p: 0,
                    borderRadius: '8px',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
                    bgcolor: 'white',
                }}>
                     <Box sx={{ p: 2 }}>
                         {filteredColumns.map((column, index) => (
                            <React.Fragment key={column.id}>
                                 <Box
                                    onClick={() => openChatDialog(column)}
                                     sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        py: 2,
                                        px: isSmallScreen ? 0 : 2,
                                        cursor: 'pointer',
                                        '&:hover': { bgcolor: SECONDARY_BG_COLOR },
                                         transition: 'background-color 0.2s ease-in-out',
                                    }}
                                >
                                     <Box sx={{ flexGrow: 1, pr: 2 }}>
                                         <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                             <SubjectIcon sx={{ mr: 1, color: PRIMARY_COLOR }} />
                                             <Typography variant="body1" sx={{ fontWeight: 'bold', color: PRIMARY_COLOR }}>
                                                 {column.board?.name || 'Без названия'}
                                             </Typography>
                                         </Box>
                                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                             <GroupIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                             <Typography variant="body2" color="text.secondary">
                                                 Группа: {column.board?.group?.name || 'Не указана'}
                                             </Typography>
                                         </Box>
                                     </Box>
                                     <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                                         <ChatBubbleOutlineIcon sx={{ mr: 0.5, color: 'text.secondary' }} />
                                         <Typography variant="body2" color="text.secondary">
                                             {(column.messages || []).length}
                                         </Typography>
                                     </Box>
                                 </Box>
                                 {index < filteredColumns.length - 1 && (
                                     <Divider sx={{ borderColor: BORDER_COLOR }} />
                                 )}
                            </React.Fragment>
                        ))}
                     </Box>
                </Paper>
            ) : (
                <Typography variant="h6" color="textSecondary" textAlign="center">
                     {searchTerm ? 'Нет заданий, соответствующих поиску.' : 'Нет доступных переписок с преподавателями.'}
                </Typography>
            )}

            <Dialog open={openDialog} onClose={closeChatDialog} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '8px', display: 'flex', flexDirection: 'column', height: '80vh' } }}>
                <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${BORDER_COLOR}`, flexShrink: 0, bgcolor: SECONDARY_BG_COLOR }}>
                     <Box sx={{ flexGrow: 1, pr: 4 }}>
                         Переписка в колонке{' '}
                        <Typography component="span" variant="h6" sx={{ fontWeight: 'bold', color: PRIMARY_COLOR }}>
                            {selectedColumn?.board?.name || 'Без названия'}
                        </Typography>
                         {' '}
                        <Typography component="span" variant="h6" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                             ({selectedColumn?.board?.group?.name || 'Группа не указана'})
                        </Typography>
                     </Box>
                     <IconButton
                        aria-label="close"
                        onClick={closeChatDialog}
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
                    bgcolor: CHAT_BG_COLOR,
                    pr: 2,
                    pl: 2,
                }}>
                    {(selectedColumn?.messages || []).length > 0 ? (
                        selectedColumn.messages.map((message) => {
                             const isMyMessage = message.sender && message.sender.email === currentUserEmail;

                            return (
                                 <Box
                                    key={message.id}
                                     sx={{
                                        display: 'flex',
                                        justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
                                        mb: 0.5,
                                         ...(isMyMessage && { ml: 1 }),
                                         ...(!isMyMessage && { mr: 1 }),
                                    }}
                                >
                                     <Box
                                        sx={{
                                            bgcolor: isMyMessage ? PRIMARY_COLOR_LIGHT : SECONDARY_BG_COLOR,
                                            color: 'text.primary',
                                            borderRadius: '4px',
                                            p: 1.5,
                                            maxWidth: '75%',
                                            wordBreak: 'break-word',
                                            overflowWrap: 'break-word',
                                            boxShadow: 'none',
                                            border: `1px solid ${BORDER_COLOR}`,
                                            position: 'relative',
                                             '&::before': { content: 'none' },
                                        }}
                                    >
                                         <Typography variant="caption" display="block" gutterBottom sx={{ fontWeight: 'bold', color: PRIMARY_COLOR, mb: 0.5 }}>
                                            {isMyMessage ? 'Вы' : `${message.sender?.first_name || ''} ${message.sender?.last_name || ''}`}
                                        </Typography>

                                        <Typography variant="body1">
                                            {message.text}
                                        </Typography>
                                        {message.file && (
                                            <Typography variant="body2" sx={{ mt: 1 }}>
                                                <a
                                                    href={message.file}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ color: PRIMARY_COLOR, textDecoration: 'underline' }}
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
                <Box sx={{ p: 1.5, borderTop: `1px solid ${BORDER_COLOR}`, display: 'flex', alignItems: 'flex-end', gap: 1, flexShrink: 0, bgcolor: CHAT_BG_COLOR }}>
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
                        <IconButton component="span" sx={{ p: '8px', color: PRIMARY_COLOR }}>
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
                                '& fieldset': { borderColor: BORDER_COLOR },
                                '&:hover fieldset': { borderColor: PRIMARY_COLOR },
                                '&.Mui-focused fieldset': { borderColor: PRIMARY_COLOR, borderWidth: '2px' },
                                 borderRadius: '4px',
                                 bgcolor: 'white',
                                 padding: '8px 12px',
                                 alignItems: 'center',
                             },
                             '& .MuiInputLabel-root': {
                                 transform: 'translate(12px, 10px) scale(1)',
                                '&.MuiInputLabel-shrink': {
                                     transform: 'translate(12px, -9px) scale(0.75)',
                                },
                                '&.Mui-focused': {
                                    color: PRIMARY_COLOR,
                                },
                            },
                            '& .MuiInputBase-input': {
                                 padding: 0,
                            }
                        }}
                    />

                     <Button
                        variant="contained"
                        onClick={sendMessage}
                         sx={{
                            bgcolor: PRIMARY_COLOR,
                            '&:hover': { bgcolor: PRIMARY_COLOR_DARK },
                            borderRadius: '4px',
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
        </Box>
    );
};

export default StudentHW;