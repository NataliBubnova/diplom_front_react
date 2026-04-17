import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Canvas } from 'fabric';
import {
  IconButton,
  Tooltip,
  Box,
} from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

const API_URL = 'http://127.0.0.1:8000/api';

const StudentInteractiveBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [isPaletteVisible, setIsPaletteVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    if (!canvasRef.current) {
      console.error('Canvas element is not available in the DOM.');
      return;
    }

    const canvas = new Canvas(canvasRef.current);
    canvasRef.current.__fabric_canvas__ = canvas;

    const updateCanvasSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.setWidth(width);
      canvas.setHeight(height);
      canvas.requestRenderAll();
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    const loadCanvasState = async () => {
      try {
        const response = await axios.get(`${API_URL}/interactive-boards/state/${id}/`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` },
        });

        if (response.data.canvas_state && isMounted) {
          canvas.loadFromJSON(response.data.canvas_state, () => {
            if (isMounted) {
              canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
              canvas.forEachObject((obj) => {
                obj.selectable = false;
                obj.evented = false;
                obj.setCoords();
              });
              canvas.requestRenderAll();
            }
          });
        }
      } catch (error) {
        console.error('Ошибка загрузки состояния канваса:', error);
      }
    };

    loadCanvasState();

    let isDragging = false;
    let lastX = null;
    let lastY = null;
    let isSpacePressed = false;

    const startPanning = (event) => {
      if (isSpacePressed && event.e.button === 0) {
        isDragging = true;
        lastX = event.e.clientX;
        lastY = event.e.clientY;
        canvas.selection = false;
      }
    };

    const moveCanvas = (event) => {
      if (isDragging) {
        const deltaX = event.e.clientX - lastX;
        const deltaY = event.e.clientY - lastY;
        const currentTransform = canvas.viewportTransform;
        currentTransform[4] += deltaX;
        currentTransform[5] += deltaY;
        canvas.setViewportTransform(currentTransform);
        canvas.requestRenderAll();
        lastX = event.e.clientX;
        lastY = event.e.clientY;
      }
    };

    const stopPanning = () => {
      isDragging = false;
      canvas.selection = true;
    };

    const handleMouseWheel = (event) => {
      if (event.e) {
        event.e.preventDefault();
      }
      const delta = event.e.deltaY;
      const zoomFactor = 0.1;
      const currentZoom = canvas.getZoom();
      const newZoom = Math.max(0.1, Math.min(4, delta > 0 ? currentZoom * (1 - zoomFactor) : currentZoom * (1 + zoomFactor)));
      const pointer = canvas.getPointer(event.e);
      canvas.zoomToPoint(pointer, newZoom);
      canvas.requestRenderAll();
    };

    const handleKeyDown = (event) => {
      if (event.code === 'Space') {
        isSpacePressed = true;
      }
    };

    const handleKeyUp = (event) => {
      if (event.code === 'Space') {
        isSpacePressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    canvas.on('mouse:down', startPanning);
    canvas.on('mouse:move', moveCanvas);
    canvas.on('mouse:up', stopPanning);
    canvas.on('mouse:wheel', handleMouseWheel);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas && canvas.dispose) {
           canvas.dispose();
      }
    };
  }, [id]);

  const handleExitClick = () => {
    navigate('/student-profile');
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          top: 16, 
          right: 16,
          zIndex: 10,
        }}
      >
        <Tooltip title="Выйти из доски">
          <IconButton
            onClick={handleExitClick}
            sx={{
              color: '#0000CC',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 1)', 
                color: '#000080', 
              },
            }}
          >
            <ExitToAppIcon /> 
          </IconButton>
        </Tooltip>
      </Box>

      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          zIndex: 10,
          display: 'flex',
          gap: '10px',
        }}
      >
      </div>
    </div>
  );
};

export default StudentInteractiveBoard;