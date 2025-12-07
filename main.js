const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
    // 메인 윈도우 생성
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            webSecurity: true
        },
        icon: path.join(__dirname, 'icon.png'), // 아이콘 파일이 있다면
        title: '신박한 볼링 게임',
        show: false // 준비될 때까지 숨김
    });

    // HTML 파일 로드
    mainWindow.loadFile('index.html');

    // 윈도우가 준비되면 표시
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // 개발자 도구 (선택사항)
    // mainWindow.webContents.openDevTools();

    // 윈도우가 닫히면 참조 제거
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Electron이 준비되면 윈도우 생성
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        // macOS에서 독 아이콘을 클릭하면 윈도우 재생성
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// 모든 윈도우가 닫히면 앱 종료 (macOS 제외)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

