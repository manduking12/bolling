# EXE 파일 빌드 가이드

## 사전 요구사항

1. **Node.js 설치** (버전 16 이상 권장)
   - https://nodejs.org 에서 다운로드
   - 설치 확인: `node --version`

2. **npm 설치 확인**
   - Node.js와 함께 자동 설치됨
   - 확인: `npm --version`

## 빌드 방법

### 1단계: 의존성 설치

```bash
npm install
```

이 명령어는 다음을 설치합니다:
- Electron (데스크톱 앱 프레임워크)
- electron-builder (EXE 파일 생성 도구)

### 2단계: EXE 파일 빌드

#### 방법 1: 설치 프로그램 + 포터블 버전 모두 생성
```bash
npm run build
```

#### 방법 2: Windows용만 빌드
```bash
npm run build:win
```

#### 방법 3: 배포 파일만 생성 (설치 프로그램 없이)
```bash
npm run dist
```

### 3단계: 결과 확인

빌드가 완료되면 `dist` 폴더에 다음 파일들이 생성됩니다:

- **설치 프로그램**: `신박한 볼링 게임 Setup 1.0.0.exe`
  - 더블클릭하여 설치 가능
  - 시작 메뉴와 바탕화면에 바로가기 자동 생성

- **포터블 버전**: `신박한 볼링 게임-1.0.0-win-x64.exe`
  - 설치 없이 바로 실행 가능
  - USB에 복사하여 다른 PC에서도 실행 가능

## 개발 모드로 실행 (테스트)

EXE 파일을 만들기 전에 Electron 앱을 테스트하려면:

```bash
npm start
```

또는

```bash
npm run dev
```

## 문제 해결

### 빌드 오류가 발생하는 경우

1. **Node.js 버전 확인**
   ```bash
   node --version
   ```
   버전 16 이상이어야 합니다.

2. **의존성 재설치**
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **캐시 정리**
   ```bash
   npm cache clean --force
   ```

### 빌드는 되지만 실행이 안 되는 경우

- `dist` 폴더의 exe 파일을 관리자 권한으로 실행해보세요
- 바이러스 백신 프로그램이 차단할 수 있으니 예외 처리하세요

## 파일 구조

```
게임입문프/
├── main.js              # Electron 메인 프로세스
├── index.html           # 게임 HTML
├── game.js              # 게임 로직
├── style.css            # 스타일
├── package.json         # 프로젝트 설정
└── dist/                # 빌드 결과물 (생성됨)
    ├── 신박한 볼링 게임 Setup 1.0.0.exe
    └── 신박한 볼링 게임-1.0.0-win-x64.exe
```

## 추가 정보

- 빌드된 EXE 파일은 Windows 10 이상에서 실행됩니다
- 파일 크기는 약 100-150MB 정도입니다 (Electron 런타임 포함)
- 인터넷 연결이 필요합니다 (CDN에서 Three.js와 Cannon.js 로드)

