import React, { useEffect, useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Container,
    Paper,
    Box,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    useMediaQuery,
    useTheme,
    IconButton,
    Drawer,
    Avatar,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import axios from 'axios';
import StudentHW from "./StudentHW";
import StudentInteractiveBoards from "./StudentInteractiveBoards";
import { useNavigate } from 'react-router-dom';

const StudentProfile = () => {
    const navigate = useNavigate();
    const [studentData, setStudentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        first_name: '',
        last_name: '',
        middle_name: '',
        email: '',
    });
    const [allGroups, setAllGroups] = useState([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedGroupId, setSelectedGroupId] = useState('');
    const [currentGroup, setCurrentGroup] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const lightBlueNavbar = '#64B5F6'; 
    const darkerLightBlue = '#42A5F5';

    console.log(studentData);
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setError('Токен не найден. Пожалуйста, войдите снова.');
                    navigate('/login');
                    return;
                }

                console.log('Начало загрузки данных студента и списка групп...');
                const studentResponse = await axios.get('http://127.0.0.1:8000/api/users/me/', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const userDataFromApi = studentResponse.data;
                console.log('Данные студента получены из API (первичные):', userDataFromApi);

                setStudentData(userDataFromApi);

                setEditData({
                    first_name: userDataFromApi.first_name,
                    last_name: userDataFromApi.last_name,
                    middle_name: userDataFromApi.middle_name || '',
                    email: userDataFromApi.email,
                });

                let initialGroupId = '';
                if (userDataFromApi.group) {
                    setCurrentGroup(userDataFromApi.group);
                }
                setSelectedGroupId(initialGroupId);
                console.log('selectedGroupId инициализирован (первичный):', initialGroupId);

                const groupsResponse = await axios.get('http://127.0.0.1:8000/api/groups/', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const groupsData = groupsResponse.data;
                console.log('Список групп получен:', groupsData);
                setAllGroups(groupsData);

                setLoading(false);
                console.log('Первичная загрузка данных завершена.');

            } catch (err) {
                setError('Ошибка загрузки данных.');
                console.error('Ошибка при первичной загрузке:', err);
                if (err.response && err.response.status === 401) {
                    localStorage.removeItem('access_token');
                    navigate('/login');
                }
                setLoading(false);
                setStudentData(null);
                setAllGroups([]);
            }
        };

        fetchData();
    }, [navigate]);

    useEffect(() => {
        if (studentData && allGroups.length > 0 && studentData.group !== undefined && studentData.group !== null) {
             console.log('--- Начинается обновление studentData.group после загрузки allGroups ---');
             console.log('Текущий studentData перед обновлением group:', studentData);
             console.log('Загруженный allGroups:', allGroups);

             let groupIdToFind = null;
             const currentGroupFromStudentData = studentData.group;

             if (typeof currentGroupFromStudentData === 'number') {
                 groupIdToFind = currentGroupFromStudentData;
                 console.log(`Текущая group в studentData - ID: ${groupIdToFind}`);
             } else if (typeof currentGroupFromStudentData === 'object' && currentGroupFromStudentData !== null && currentGroupFromStudentData.id) {
                  groupIdToFind = currentGroupFromStudentData.id;
                  console.log(`Текущая group в studentData - объект с ID: ${groupIdToFind}`);
             } else {
                  console.log('Текущая group в studentData не является числом или объектом с ID.');
             }


             if (groupIdToFind !== null) {
                  console.log(`Поиск полного объекта группы с ID ${groupIdToFind} в allGroups...`);
                  const fullGroup = allGroups.find(group => String(group.id) === String(groupIdToFind));

                  console.log('Результат поиска полного объекта группы:', fullGroup);

                  if (fullGroup && (typeof currentGroupFromStudentData !== 'object' || currentGroupFromStudentData.id !== fullGroup.id || currentGroupFromStudentData.name !== fullGroup.name)) {
                       console.log('Найден полный объект группы, и он отличается от текущего. Обновляем studentData...');
                       setStudentData(prevData => {
                            if (!prevData) return null; 
                             return {
                                ...prevData,
                                group: fullGroup 
                             };
                       });
                       console.log('studentData.group обновлен на полный объект.');
                  } else if (!fullGroup && currentGroupFromStudentData !== null) {
                        console.warn(`Полный объект группы с ID ${groupIdToFind} не найден в списке allGroups. Установка studentData.group в null.`);
                         setStudentData(prevData => {
                            if (!prevData) return null; 
                             return {
                                ...prevData,
                                group: null 
                             };
                       });
                       console.log('studentData.group установлен в null.');
                  } else {
                       console.log('Group в studentData уже является полным объектом ИЛИ null, или не найдено полное совпадение, не требуется обновление.');
                  }

             } else {
                  if (studentData.group !== null) {
                      console.log('Не удалось определить ID группы из studentData.group. Установка studentData.group в null.');
                       setStudentData(prevData => {
                            if (!prevData) return null;
                             return {
                                ...prevData,
                                group: null 
                             };
                       });
                       console.log('studentData.group установлен в null.');
                  } else {
                      console.log('studentData.group уже null, обновление не требуется.');
                  }
             }

             console.log('--- Обновление studentData.group завершено ---');
        } else if (studentData && studentData.group === undefined && studentData.group !== null) {
              console.log('studentData.group отсутствует или null при загруженных allGroups. Убеждаемся, что состояние null.');
               setStudentData(prevData => {
                    if (!prevData) return null;
                     if (prevData.group !== null) {
                         console.log('Обновляем studentData.group на null.');
                         return {
                            ...prevData,
                            group: null
                         };
                     }
                     console.log('studentData.group уже null.');
                     return prevData;
                });
        }

    }, [studentData, allGroups]);

    const handleEditSubmit = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const dataToSubmit = {
                first_name: editData.first_name,
                last_name: editData.last_name,
                middle_name: editData.middle_name || null,
                email: editData.email,
                group: selectedGroupId ? parseInt(selectedGroupId, 10) : null, 
            };

            console.log('Отправка данных для обновления:', dataToSubmit);
            const response = await axios.put(
                'http://127.0.0.1:8000/api/users/me/',
                 dataToSubmit,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log('Ответ сервера после обновления:', response.data);
            setStudentData(response.data);
            console.log('studentData обновлен после сохранения (сырые данные из API):', response.data);


             let newSelectedGroupId = '';
             if (response.data.group) {
                  if (typeof response.data.group === 'number') {
                       newSelectedGroupId = String(response.data.group);
                  } else if (typeof response.data.group === 'object' && response.data.group !== null && response.data.group.id) {
                       newSelectedGroupId = String(response.data.group.id);
                  }
             }
            setSelectedGroupId(newSelectedGroupId);
            console.log('selectedGroupId обновлен после сохранения:', newSelectedGroupId);


            setIsEditing(false); 
            alert('Данные успешно обновлены!');
        } catch (err) {
            console.error('Ошибка обновления данных:', err);
             if (err.response && err.response.data) {
                 let errorMessages = [];
                 if (err.response.data.detail) {
                     errorMessages.push(err.response.data.detail);
                 }
                 if (typeof err.response.data === 'object') {
                     Object.keys(err.response.data).forEach(key => {
                         if (Array.isArray(err.response.data[key])) {
                              errorMessages.push(`${key}: ${err.response.data[key].join(' ')}`);
                         } else if (typeof err.response.data[key] === 'string') {
                              errorMessages.push(`${key}: ${err.response.data[key]}`);
                         }
                     });
                 }


                 const serverErrors = errorMessages.length > 0 ? errorMessages.join('\n') : 'Неизвестная ошибка с сервера.';
                 alert(`Ошибка при обновлении данных:\n${serverErrors}`);
             } else {
                 alert('Ошибка при обновлении данных.');
             }
        }
    };

    const handleGroupSelectChange = (event) => {
        console.log('Выбрана новая группа (ID):', event.target.value);
        setSelectedGroupId(event.target.value);
    };

    const handleExit = () => {
        localStorage.removeItem('access_token');
        navigate('/login');
    };
    const buttonNavStyle = {
      mr: 2,
      fontSize: '1rem',
      color: '#fff',
      '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.15)' }, 
    };

    const buttonStyle = {
      fontSize: '1rem',
      color: '#fff',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      borderRadius: 1,
      mb: 1,
    };

    const mainButtonStyle = {
         backgroundColor: darkerLightBlue,
         color: '#fff',
         '&:hover': { backgroundColor: '#0077CC' },
         boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
         borderRadius: 1,
    };


    if (loading) {
        return (
            <Container>
                <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    if (error || !studentData) {
        return (
            <Container>
                <Typography variant="h6" color="error">
                    {error || 'Данные студента не загружены.'}
                </Typography>
            </Container>
        );
    }


    return (
        <>
             <Box
                sx={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: `linear-gradient(135deg, #e0f7fa 0%, #bbdefb 100%)`,
                  backgroundSize: 'cover',
                  zIndex: -1,
                }}
              />

              <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <Box
                  sx={{
                    width: 250,
                    height: '100%',
                    backgroundColor: lightBlueNavbar,
                    color: '#fff',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 2,
                  }}
                >
                  <Box sx={{ p: 4 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Меню
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Button fullWidth onClick={() => {
                        setActiveTab(0);
                        setDrawerOpen(false);
                      }} sx={buttonStyle}>
                        Личный кабинет
                      </Button>
                      <Button fullWidth onClick={() => {
                        setActiveTab(1);
                        setDrawerOpen(false);
                      }} sx={buttonStyle}>
                        Задания
                      </Button>
                      <Button fullWidth onClick={() => {
                        setActiveTab(2);
                        setDrawerOpen(false);
                      }} sx={buttonStyle}>
                        Интерактивные доски
                      </Button>
                    </Box>
                  </Box>
                  <Box sx={{ p: 2, borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
                    <Button fullWidth variant="contained" onClick={handleExit} sx={{
                      fontSize: '1rem',
                      color: '#fff',
                      backgroundColor: darkerLightBlue,
                      '&:hover': { backgroundColor: '#0077CC' },
                      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                      borderRadius: 1,
                    }}>
                      Выход
                    </Button>
                  </Box>
                </Box>
              </Drawer>

            <AppBar position="fixed" sx={{ backgroundColor: lightBlueNavbar }}>
                <Toolbar>
                    {isMobile ? (
                        <IconButton
                          edge="start"
                          color="inherit"
                          aria-label="menu"
                          onClick={() => setDrawerOpen(true)}
                          sx={{ mr: 2 }}
                        >
                          <MenuIcon />
                        </IconButton>
                      ) : (
                        <>
                            <Button
                                color="inherit"
                                onClick={() => setActiveTab(0)}
                                sx={buttonNavStyle} 
                            >
                                Личный кабинет
                            </Button>
                            <Button
                                color="inherit"
                                onClick={() => setActiveTab(1)}
                                sx={buttonNavStyle}
                            >
                                Задания
                            </Button>
                             <Button
                                color="inherit"
                                onClick={() => setActiveTab(2)}
                                sx={buttonNavStyle}
                            >
                                Интерактивные доски
                            </Button>
                        </>
                    )}
                    <Box sx={{ flexGrow: 1 }} />
                     {!isMobile && (
                        <Button
                            variant="outlined"
                            onClick={handleExit}
                            sx={{
                                color: '#fff',
                                borderColor: '#fff',
                                '&:hover': {
                                    borderColor: '#e0e0e0',
                                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                },
                            }}
                        >
                            Выход
                        </Button>
                     )}
                </Toolbar>
            </AppBar>

            <Container maxWidth="md" sx={{ marginTop: '88px', pb: 8 }}>

                {activeTab === 0 && (
                    <Paper elevation={3} sx={{
                        p: 4,
                        mt: 4,
                        borderRadius: 3,
                        minHeight: '35vh',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 2,
                        position: 'relative',
                    }}>
                         <Box
                            sx={{
                              position: 'relative',
                              width: '100%',
                              height: '150px',
                              overflow: 'hidden',
                              borderRadius: 2,
                              border: '1px solid #ccc',
                              background: '#f0f0f0',
                            }}
                          >
                              <img
                                src="https://mozgvkorobke.com/wp-content/uploads/2022/10/%D0%9C%D0%9F%D0%93%D0%A3_Photo-0001-1024x819.jpg"
                                alt="Background"
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  filter: 'blur(3px)',
                                  transform: 'scale(1.2) rotateX(25deg) rotateY(-4deg)',
                                }}
                              />
                          </Box>
                        <Avatar
                            alt="Студент"
                            src="https://ukcamp.ru/wp/wp-content/uploads/2019/07/mpgu2.png"
                            sx={{
                              position: 'absolute',
                              top: 'calc(150px - 75px)',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: 200,
                              height: 200,
                              border: '4px solid #fff',
                              boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                            }}
                          />
                         <Box sx={{ textAlign: 'center', mt: 10 }}>
                            <Typography variant="h4" gutterBottom>
                                {studentData.first_name} {studentData.middle_name || ''} {studentData.last_name}
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'normal' }}>
                                <strong>Email:</strong> {studentData.email}
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'normal' }}>
                                <strong>Текущая группа: </strong>
                                {currentGroup || 'Не указана'}
                            </Typography>
                         </Box>

                        <Box mt={4} width="100%" display="flex" flexDirection="column" alignItems="center">
                            {!isEditing && ( 
                                 <>
                                     <Box sx={{ flexGrow: 1, mt: 4 }} />

                                     <Button
                                       variant="contained"
                                       onClick={() => {
                                           setIsEditing(true);
                                           setSelectedGroupId(studentData?.group?.id ? String(studentData.group.id) : '');
                                           setEditData({
                                                first_name: studentData.first_name,
                                                last_name: studentData.last_name,
                                                middle_name: studentData.middle_name || '',
                                                email: studentData.email,
                                           });
                                            console.log('Режим редактирования включен. selectedGroupId установлен:', studentData?.group?.id ? String(studentData.group.id) : '');
                                       }}
                                       sx={{
                                          position: 'absolute',
                                          bottom: 16,
                                          right: 16,
                                          ...mainButtonStyle,
                                       }}
                                     >
                                       Изменить данные
                                     </Button>
                                 </>
                            )}
                             {isEditing && (
                                 <>
                                     <TextField
                                       label="Имя"
                                       margin="dense"
                                       fullWidth
                                       value={editData.first_name}
                                       onChange={(e) => setEditData({ ...editData, first_name: e.target.value })}
                                       sx={{ width: '70%' }}
                                     />
                                     <TextField
                                       label="Фамилия"
                                       margin="dense"
                                       fullWidth
                                       value={editData.last_name}
                                       onChange={(e) => setEditData({ ...editData, last_name: e.target.value })}
                                        sx={{ width: '70%' }}
                                     />
                                     <TextField
                                       label="Отчество"
                                       margin="dense"
                                       fullWidth
                                       value={editData.middle_name}
                                       onChange={(e) => setEditData({ ...editData, middle_name: e.target.value })}
                                        sx={{ width: '70%' }}
                                     />
                                     <TextField
                                       label="Email"
                                       margin="dense"
                                       type="email"
                                       fullWidth
                                       value={editData.email}
                                       onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                                        sx={{ width: '70%' }}
                                     />
                                     <FormControl fullWidth sx={{ mt: 2, mb: 2, width: '70%' }}>
                                        <InputLabel id="group-select-label">Группа</InputLabel>
                                        <Select
                                            labelId="group-select-label"
                                            id="group-select"
                                            value={selectedGroupId} 
                                            label="Группа"
                                            onChange={handleGroupSelectChange} 
                                        >
                                            <MenuItem value="">
                                                 <em>Не указана</em>
                                            </MenuItem>
                                            {allGroups.map((group) => (
                                                <MenuItem key={group.id} value={String(group.id)}>
                                                    {group.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                     </FormControl>


                                    <Box mt={2} display="flex" justifyContent="center" width="70%">
                                        <Button
                                            variant="outlined"
                                            onClick={() => {
                                                setIsEditing(false);
                                                setSelectedGroupId(studentData?.group?.id ? String(studentData.group.id) : '');
                                                setEditData({
                                                    first_name: studentData.first_name,
                                                    last_name: studentData.last_name,
                                                    middle_name: studentData.middle_name || '',
                                                    email: studentData.email,
                                                });
                                                console.log('Режим редактирования отменен. selectedGroupId установлен:', studentData?.group?.id ? String(studentData.group.id) : '');
                                            }}
                                            sx={{ mr: 2 }}
                                        >
                                            Отмена
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={handleEditSubmit} 
                                            sx={mainButtonStyle} 
                                        >
                                            Сохранить
                                        </Button>
                                    </Box>
                                 </>
                             )}
                        </Box>
                    </Paper>
                )}

                {activeTab === 1 && (
                    <StudentHW />
                )}

                {activeTab === 2 && (
                    <StudentInteractiveBoards />
                )}
            </Container>
        </>
    );
};

export default StudentProfile;