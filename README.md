# 신박한 볼링 게임 🎳

수학과 물리 엔진을 활용한 3D 볼링 게임입니다.

## 특징

이 게임은 다음 개념들을 활용합니다:

### 수학 개념
- **Matrix Transform**: 핀 배치와 3D 공간 변환
- **Affine Transform**: 레인과 오브젝트의 위치 변환
- **Dot Product**: 방향 벡터 계산 및 공의 방향 결정
- **Cross Product**: 공의 회전(각속도) 계산

### 물리 및 게임 개발 개념
- **Collision Detection**: 핀과 공의 충돌 감지
- **Rigid Body Dynamics**: Cannon.js를 사용한 강체 물리 시뮬레이션
- **3D Game Development**: Three.js를 사용한 3D 그래픽 렌더링
- **Graphical Rendering**: 실시간 3D 렌더링 및 그림자

## 기술 스택

- **Three.js**: 3D 그래픽 렌더링
- **Cannon.js**: 물리 엔진 (Rigid Body Dynamics)
- **HTML5/CSS3/JavaScript**: 게임 인터페이스

## 설치 및 실행

### 방법 1: HTTP 서버 사용 (권장)

```bash
# 의존성 설치 (선택사항)
npm install

# 개발 서버 실행
npm start
```

브라우저에서 `http://localhost:8080` 접속

### 방법 2: 직접 실행

`index.html` 파일을 브라우저에서 직접 열기 (일부 브라우저에서는 CORS 정책으로 인해 작동하지 않을 수 있음)

## 게임 플레이 방법

1. **각도 조절**: 슬라이더를 사용하여 공의 방향을 조절합니다 (-30° ~ +30°)
2. **파워 조절**: "공 던지기" 버튼을 길게 눌러 파워를 조절합니다
3. **카메라 조작**:
   - 마우스 드래그: 카메라 회전
   - 마우스 휠: 줌 인/아웃
4. **리셋**: "리셋" 버튼으로 게임을 초기화합니다

## 게임 규칙

- 총 10프레임을 플레이합니다
- 각 프레임마다 최대 2번의 기회가 있습니다
- 넘어진 핀의 개수만큼 점수가 추가됩니다
- 모든 핀을 쓰러뜨리면 다음 프레임으로 진행합니다

## 구현 세부사항

### 물리 시뮬레이션
- 중력: -9.82 m/s²
- 마찰력: 공 0.1, 핀 0.3
- 반발 계수: 0.3
- 공의 질량: 7kg
- 핀의 질량: 1.5kg

### 3D 렌더링
- 실시간 그림자 (PCF Soft Shadow)
- 조명: Ambient + Directional Light
- 안티앨리어싱 적용

## 브라우저 호환성

- Chrome (권장)
- Firefox
- Edge
- Safari

## 라이선스

MIT

