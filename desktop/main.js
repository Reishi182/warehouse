const { app, BrowserWindow } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js') // Optional if you add preload later
    },
    icon: path.join(__dirname, 'icon.png') // Ensure you have an icon if you want one
  });

  // In development, you might want to load the local dev server
  // In production, load the built index.html
  // For this wrapper approach, we will prioritize loading the local build for simplicity in the "start" command
  // But if the user wants dev mode, they can change this logic.
  
  // Checking if we are in dev mode via env var or is-dev
  // Note: Since we are running 'npm start' in desktop which is 'electron .'
  // We want it to load the ../dist/index.html unless specified otherwise.
  
  const startUrl = isDev 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, '../dist/index.html')}`;

  // However, isDev might be true just because we launch from terminal.
  // Let's rely on existence of file for production feel or valid localhost.
  // For the requested wrapper flow (build -> run), we likely want file protocol.
  
  // Let's modify to: try to load localhost if available (dev), else load file.
  // Actually, standard pattern:
  if (isDev) {
     // If you run 'npm start' in desktop folder, isDev is usually true.
     // But we want to test the *built* app.
     // Let's override for this specific wrapper use case to load file if we want to test the build.
     // But usually 'electron .' is for dev. 
     // Let's stick to standard: Dev -> localhost, Prod -> file.
     // User will need to run the vite server for dev mode to work.
     
     // To test the BUILD, we should probably force file loading or ensure NODE_ENV=production.
     // For now, let's assume if the user runs the "desktop" script we devised, they want to see the build.
     
     // Simple approach:
     // If command argument --force-file is passed, load file.
  }

  // To keep it simple for the user request "create a new folder for the desktop app... using the same project":
  // We will load the file path. The user can use "dev" mode if they set it up.
  
  mainWindow.loadURL(`file://${path.join(__dirname, '../dist/index.html')}`);

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
