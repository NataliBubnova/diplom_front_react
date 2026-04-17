import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Canvas, PencilBrush, Textbox, Rect, Circle, Triangle, Line } from 'fabric';
import { HexColorPicker } from 'react-colorful';
import {
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Save as SaveIcon,
  Brush as BrushIcon,
  Stop as StopIcon,
  TextFields as TextFieldsIcon,
  Rectangle as RectangleIcon,
  Circle as CircleIcon,
  Triangle as TriangleIcon,
  HorizontalRule as LineIcon,
  Delete as DeleteIcon,
  DeleteForever as DeleteAllIcon,
  Palette as PaletteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';

const API_URL = 'http://127.0.0.1:8000/api';

const CanvasEditor = () => {
  const { id } = useParams();
  const canvasRef = useRef(null);
  const [drawingMode, setDrawingMode] = useState(false);
  const [brushColor, setBrushColor] = useState('#000');
  const [fontSize, setFontSize] = useState(20);
  const [isAnythingSelected, setIsAnythingSelected] = useState(false);
  const [selectedShape, setSelectedShape] = useState('rectangle');
  const [isPaletteVisible, setIsPaletteVisible] = useState(true); 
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
                if (!obj.visible) obj.set('visible', true);
                if (obj.opacity === 0) obj.set('opacity', 1);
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

    const handleSelectionChange = () => {
      const activeObjects = canvas.getActiveObjects();
      setIsAnythingSelected(activeObjects.length > 0);

      if (activeObjects.length === 1 && activeObjects[0].type === 'textbox') {
        setFontSize(activeObjects[0].fontSize);
      }
    };

    canvas.on('selection:created', handleSelectionChange);
    canvas.on('selection:updated', handleSelectionChange);
    canvas.on('selection:cleared', () => setIsAnythingSelected(false));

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

    const attachPanHandlers = () => {
      canvas.on('mouse:down', startPanning);
      canvas.on('mouse:move', moveCanvas);
      canvas.on('mouse:up', stopPanning);
    };

    const handleMouseWheel = (event) => {
      if (event.e) {
        event.e.preventDefault();
      }

      const delta = event.e.deltaY;
      const zoomFactor = 0.1;
      const currentZoom = canvas.getZoom();
      const newZoom = Math.max(0.1, Math.min(4, delta > 0 ? currentZoom - zoomFactor : currentZoom + zoomFactor));

      const pointer = canvas.getPointer(event.e);
      canvas.zoomToPoint(pointer, newZoom);
      canvas.requestRenderAll();
    };

    canvas.on('mouse:wheel', handleMouseWheel);

    const handleKeyDown = (event) => {
      if (event.code === 'Space') {
        isSpacePressed = true;
      }

      if (event.code === 'Delete') {
        deleteSelectedObjects(canvas);
      }
    };

    const handleKeyUp = (event) => {
      if (event.code === 'Space') {
        isSpacePressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    attachPanHandlers();

    return () => {
      isMounted = false;
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas) canvas.dispose();
    };
  }, [id]);

  const toggleDrawingMode = () => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    const newDrawingMode = !drawingMode;
    canvas.isDrawingMode = newDrawingMode;

    if (newDrawingMode && !canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush = new PencilBrush(canvas);
    }

    if (newDrawingMode && canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.width = 5;
      canvas.freeDrawingBrush.color = brushColor;
    }

    setDrawingMode(newDrawingMode);
    canvas.requestRenderAll();
  };

  const changeBrushColor = (color) => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    setBrushColor(color);
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = color;
    }
  };

  const addText = () => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    const text = new Textbox('Введите текст', {
      left: 100,
      top: 100,
      fontSize: fontSize,
      fill: '#000',
      editable: true,
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
  };

  const changeFontSize = (size) => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    setFontSize(size);

    const activeObject = canvas.getActiveObject();
    if (activeObject && activeObject.type === 'textbox') {
      activeObject.set({ fontSize: size });
      canvas.requestRenderAll();
    }
  };

  const saveCanvasState = async () => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    try {
      await axios.post(
        `${API_URL}/interactive-boards/state/${id}/`,
        { canvas_state: JSON.stringify(canvas.toJSON()) },
        { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } }
      );
      alert('Состояние канваса успешно сохранено!');
    } catch (error) {
      console.error('Ошибка сохранения состояния канваса:', error);
    }
  };

  const deleteSelectedObjects = (canvas) => {
    const activeObjects = canvas.getActiveObjects();

    if (activeObjects.length > 0) {
      activeObjects.forEach((obj) => canvas.remove(obj));
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      setIsAnythingSelected(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    canvas.clear(); // Очищаем канвас
    canvas.requestRenderAll();
  };

  const togglePaletteVisibility = () => {
    setIsPaletteVisible((prev) => !prev);
  };

  const addShape = () => {
    const canvas = canvasRef.current?.__fabric_canvas__;
    if (!canvas) return;

    switch (selectedShape) {
      case 'rectangle':
        const rect = new Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 50,
          fill: brushColor,
          stroke: '#000',
          strokeWidth: 2,
          selectable: true,
        });
        canvas.add(rect);
        break;

      case 'circle':
        const circle = new Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: brushColor,
          stroke: '#000',
          strokeWidth: 2,
          selectable: true,
        });
        canvas.add(circle);
        break;

      case 'triangle':
        const triangle = new Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: brushColor,
          stroke: '#000',
          strokeWidth: 2,
          selectable: true,
        });
        canvas.add(triangle);
        break;

      case 'line':
        const line = new Line([50, 100, 200, 100], {
          stroke: brushColor,
          strokeWidth: 2,
          selectable: true,
        });
        canvas.add(line);
        break;

      default:
        break;
    }

    canvas.requestRenderAll();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          border: '1px solid black',
        }}
      />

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
        <Tooltip title="Сохранить">
          <IconButton onClick={saveCanvasState}>
            <SaveIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title={drawingMode ? "Отключить режим рисования" : "Включить режим рисования"}>
          <IconButton onClick={toggleDrawingMode}>
            {drawingMode ? <StopIcon /> : <BrushIcon />}
          </IconButton>
        </Tooltip>

        <FormControl variant="standard" sx={{ minWidth: 120 }}>
          <InputLabel id="shape-select-label">Фигура</InputLabel>
          <Select
            labelId="shape-select-label"
            value={selectedShape}
            onChange={(e) => setSelectedShape(e.target.value)}
            label="Фигура"
          >
            <MenuItem value="rectangle">Прямоугольник</MenuItem>
            <MenuItem value="circle">Круг</MenuItem>
            <MenuItem value="triangle">Треугольник</MenuItem>
            <MenuItem value="line">Линия</MenuItem>
          </Select>
        </FormControl>

        <Tooltip title="Добавить фигуру">
          <IconButton onClick={addShape}>
            <RectangleIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Добавить текст">
          <IconButton onClick={addText}>
            <TextFieldsIcon />
          </IconButton>
        </Tooltip>

        <FormControl variant="standard" sx={{ minWidth: 60 }}>
          <InputLabel id="font-size-select-label">Размер шрифта</InputLabel>
          <Select
            labelId="font-size-select-label"
            value={fontSize}
            onChange={(e) => changeFontSize(Number(e.target.value))}
            label="Размер шрифта"
          >
            <MenuItem value={10}>10px</MenuItem>
            <MenuItem value={16}>16px</MenuItem>
            <MenuItem value={20}>20px</MenuItem>
            <MenuItem value={24}>24px</MenuItem>
            <MenuItem value={32}>32px</MenuItem>
            <MenuItem value={48}>48px</MenuItem>
            <MenuItem value={64}>64px</MenuItem>
          </Select>
        </FormControl>

        {isAnythingSelected && (
          <Tooltip title="Удалить выделенное">
            <IconButton onClick={() => deleteSelectedObjects(canvasRef.current?.__fabric_canvas__)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        )}

        <Tooltip title="Удалить всё">
          <IconButton onClick={clearCanvas}>
            <DeleteAllIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title={isPaletteVisible ? "Скрыть палитру" : "Показать палитру"}>
          <IconButton onClick={togglePaletteVisibility}>
            {isPaletteVisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
          </IconButton>
        </Tooltip>
      </div>

      {isPaletteVisible && (
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <HexColorPicker
            color={brushColor}
            onChange={changeBrushColor}
          />
          <div
            style={{
              width: '50px',
              height: '20px',
              backgroundColor: brushColor,
              border: '1px solid black',
            }}
          />
        </div>
      )}
    </div>
  );
};

export default CanvasEditor;