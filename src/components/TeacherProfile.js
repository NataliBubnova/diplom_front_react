import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Paper,
  Box,
  CircularProgress,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
  Grid,
  Avatar,
  Divider,
  Collapse,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore'; 
import axios from 'axios';
import MenuIcon from '@mui/icons-material/Menu';
import HomeworkBoards from './HomeworkBoards';
import InteractiveBoards from './InteractiveBoards';

const TeacherProfile = () => {
  const [teacherData, setTeacherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [groups, setGroups] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [boards, setBoards] = useState([]);
  const [interactiveBoards, setInteractiveBoards] = useState([]);
  const [activeTab, setActiveTab] = useState(0); 
  const [drawerOpen, setDrawerOpen] = useState(false); 
  const [editing, setEditing] = useState(false); 
  const [editData, setEditData] = useState({
    first_name: '',
    last_name: '',
    middle_name: '',
    email: '',
  }); 
  const [groupsListOpen, setGroupsListOpen] = useState(false); 

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          setError('Токен не найден. Пожалуйста, войдите снова.');
          return;
        }
        const response = await axios.get('http://127.0.0.1:8000/api/users/me/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeacherData(response.data);
        setEditData({
          first_name: response.data.first_name,
          last_name: response.data.last_name,
          middle_name: response.data.middle_name || '',
          email: response.data.email,
        });
        const groupsResponse = await axios.get('http://127.0.0.1:8000/api/groups/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAllGroups(groupsResponse.data);
        const boardsResponse = await axios.get('http://127.0.0.1:8000/api/boards/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBoards(boardsResponse.data);
         const interactiveBoardsResponse = await axios.get('http://127.0.0.1:8000/api/interactive-boards/', {
            headers: { Authorization: `Bearer ${token}` },
         });
         setInteractiveBoards(interactiveBoardsResponse.data);

        setLoading(false);
      } catch (err) {
        setError('Ошибка загрузки данных профиля.');
        console.error('Ошибка:', err);
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, []);

  const handleEditSubmit = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.put(
        'http://127.0.0.1:8000/api/users/me/',
        editData, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTeacherData(prevData => ({
        ...prevData, 
        ...response.data, 
        my_groups: prevData.my_groups
      }));
      setEditing(false); 
      alert('Данные успешно обновлены!');
    } catch (err) {
      console.error('Ошибка обновления данных:', err);
      alert('Ошибка при обновлении данных.');
    }
  };

  const handleSearch = () => {
    const filtered = allGroups.filter((group) =>
      group.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setGroups(filtered);
    setGroupsListOpen(filtered.length > 0);
  };

  const addGroupToTeacher = async (groupId) => {
    try {
      const token = localStorage.getItem('access_token');
      const currentGroupIds = (teacherData?.my_groups || []).map((group) => group.id);
      if (currentGroupIds.includes(groupId)) {
           alert('Эта группа уже добавлена.');
           return;
      }
      const response = await axios.put(
        'http://127.0.0.1:8000/api/users/me/',
        { my_groups: [...currentGroupIds, groupId] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTeacherData(response.data);
      alert('Группа успешно добавлена!');
    } catch (err) {
      console.error('Ошибка добавления группы:', err);
      alert('Ошибка при добавлении группы.');
    }
  };

  const createGroup = async () => {
     if (!newGroupName.trim()) {
          alert('Название группы не может быть пустым.');
          return;
     }
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.post(
        'http://127.0.0.1:8000/api/groups/',
        { name: newGroupName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAllGroups([...allGroups, response.data]);
      setIsCreatingGroup(false);
      setNewGroupName('');
      alert('Группа успешно создана!');
    } catch (err) {
      console.error('Ошибка создания группы:', err);
       if (err.response && err.response.data && err.response.data.name) {
            alert(`Ошибка создания группы: ${err.response.data.name[0]}`);
       } else {
           alert('Ошибка при создании группы.');
       }
    }
  };
  const handleInteractiveBoardsClick = () => {
      setActiveTab(2);
      setDrawerOpen(false);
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

  if (error) {
    return (
      <Container>
        <Typography variant="h6" color="error">
          {error}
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
          backgroundImage: `linear-gradient(135deg, #edf6f9 0%, #f3dfc1 100%)`,
          backgroundSize: 'cover',
          zIndex: -1,
        }}
      />

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box
          sx={{
            width: 250,
            height: '100%',
            backgroundColor: '#00D2C9',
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
              <Button fullWidth onClick={handleInteractiveBoardsClick} sx={buttonStyle}>
                Интерактивные доски
              </Button>
            </Box>
          </Box>
          <Box sx={{ p: 2, borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
            <Button fullWidth variant="contained" onClick={() => {
              localStorage.removeItem('access_token');
              window.location.href = '/login';
            }} sx={{
              fontSize: '1rem',
              color: '#fff',
              backgroundColor: '#00AFA7',
              '&:hover': { backgroundColor: '#008F87' },
              boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
              borderRadius: 1,
            }}>
              Выход
            </Button>
          </Box>
        </Box>
      </Drawer>
      <AppBar position="fixed" sx={{ backgroundColor: '#00D2C9' }}>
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
                onClick={handleInteractiveBoardsClick}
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
              onClick={() => {
                localStorage.removeItem('access_token');
                window.location.href = '/login';
              }}
              sx={{
                color: '#fff',
                borderColor: '#fff',
                '&:hover': {
                  borderColor: '#e0e0e0',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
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
          <Paper
            elevation={3}
            sx={{
              p: 4,
              mt: 4, 
              borderRadius: 3,
              minHeight: '35vh', 
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              position: 'relative', 
            }}
          >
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
                src="https://cdnn21.img.ria.ru/images/07e7/04/05/1863091673_0:36:3133:1798_1920x1080_80_0_0_9a9236ef6f16497490755cbcfa04a5e4.jpg"
                alt="Background"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  filter: 'blur(3px)',
                  transform: 'scale(1.3)',
                }}
              />

            </Box>
            <Avatar
                alt="Преподаватель"
                src="https://arpo.su/wp-content/uploads/2023/03/logotip-mpgu.png"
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
                {teacherData.first_name} {teacherData.middle_name || ''} {teacherData.last_name}
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
                Email: {teacherData.email}
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: 'Georgia, serif', fontWeight: 'bold' }}>
                Мои группы:{' '}
                {teacherData.my_groups && teacherData.my_groups.length > 0
                  ? teacherData.my_groups.map((group) => group.name).join(', ')
                  : 'Нет групп'}
              </Typography>
            </Box>
            <Box mt={4} width="100%" display="flex" flexDirection="column" alignItems="center"> 
               <TextField
                 label="Поиск группы"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 sx={{ mb: 2, width: '70%' }} 
               />

               <Box display="flex" gap={2} justifyContent="center">
                 <Button
                   variant="contained"
                   onClick={handleSearch}
                   sx={{
                     backgroundColor: '#00D2C9',
                     color: '#fff',
                     '&:hover': { backgroundColor: '#00AFA7' },
                   }}
                 >
                   Найти
                 </Button>
                 <Button
                   variant="contained"
                   onClick={() => setIsCreatingGroup(true)}
                   sx={{
                     backgroundColor: '#00D2C9',
                     color: '#fff',
                     '&:hover': { backgroundColor: '#00AFA7' },
                   }}
                 >
                   Создать группу
                 </Button>
               </Box>

              {groups.length > 0 && (
                 <ListItem button onClick={() => setGroupsListOpen(!groupsListOpen)} sx={{ mt: 2, borderBottom: '1px solid #eee', width: '70%' }}> {/* Установлена ширина */}
                   <ListItemText primary={`Найдено групп: ${groups.length}`} />
                   {groupsListOpen ? <ExpandLess /> : <ExpandMore />}
                 </ListItem>
               )}

              <Collapse in={groupsListOpen} timeout="auto" unmountOnExit sx={{ width: '70%' }}> 
                <List component="div" disablePadding>
                  {groups.map((group) => (
                    <ListItem key={group.id} divider sx={{ pl: 4 }}> 
                      <ListItemText primary={group.name} />
                      {(teacherData?.my_groups || []).some(g => g.id === group.id) ? (
                           <Typography variant="body2" color="textSecondary" sx={{ ml: 2 }}>Добавлена</Typography>
                      ) : (
                           <Button
                             variant="outlined"
                             size="small"
                             onClick={() => addGroupToTeacher(group.id)}
                             sx={{
                               color: '#00D2C9',
                               borderColor: '#00D2C9',
                               '&:hover': { borderColor: '#00AFA7', color: '#00AFA7' },
                             }}
                           >
                             Добавить
                           </Button>
                      )}
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            </Box>
            <Box sx={{ flexGrow: 1, mt: 4 }} /> 

            <Button
              variant="contained"
              onClick={() => setEditing(true)}
              sx={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                backgroundColor: '#00AFA7',
                color: '#fff',
                '&:hover': { backgroundColor: '#008F87' },
              }}
            >
              Изменить данные
            </Button>

          </Paper>
        )}

        {activeTab === 1 && <HomeworkBoards boards={boards} currentUserEmail={teacherData.email} />}
         {activeTab === 2 && <InteractiveBoards boards={interactiveBoards} />}

      </Container>

      <Dialog open={editing} onClose={() => setEditing(false)}>
        <DialogTitle>Редактирование профиля</DialogTitle>
        <DialogContent>
          <TextField
            label="Имя"
            margin="dense"
            fullWidth
            value={editData.first_name}
            onChange={(e) => setEditData({ ...editData, first_name: e.target.value })}
          />
          <TextField
            label="Фамилия"
            margin="dense"
            fullWidth
            value={editData.last_name}
            onChange={(e) => setEditData({ ...editData, last_name: e.target.value })}
          />
          <TextField
            label="Отчество"
            margin="dense"
            fullWidth
            value={editData.middle_name}
            onChange={(e) => setEditData({ ...editData, middle_name: e.target.value })}
          />
          <TextField
            label="Email"
            margin="dense"
            type="email"
            fullWidth
            value={editData.email}
            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(false)}>Отмена</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            sx={{
              backgroundColor: '#00D2C9',
              color: '#fff',
              '&:hover': { backgroundColor: '#00AFA7' },
            }}
          >
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={isCreatingGroup} onClose={() => setIsCreatingGroup(false)}>
        <DialogTitle>Создание новой группы</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Название группы"
            type="text"
            fullWidth
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsCreatingGroup(false)}>Отмена</Button>
          <Button
            onClick={createGroup}
            variant="contained"
            sx={{
              backgroundColor: '#00D2C9',
              color: '#fff',
              '&:hover': { backgroundColor: '#00AFA7' },
            }}
          >
            Создать
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const buttonNavStyle = {
  mr: 2,
  fontSize: '1rem',
  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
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

export default TeacherProfile;