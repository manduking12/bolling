import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as CANNON from 'cannon-es';

// 게임 상태
let scene, camera, renderer, controls;
let world;
let bowlingBall, pins = [];
let isThrowing = false;
let power = 0;
let angle = 0;
let score = 0;
let frame = 1;
let ballsLeft = 2;
let gameStarted = false;

// DOM 요소
const canvas = document.getElementById('gameCanvas');
const scoreDisplay = document.getElementById('score');
const frameDisplay = document.getElementById('frame');
const ballsLeftDisplay = document.getElementById('ballsLeft');
const powerBarFill = document.getElementById('powerBarFill');
const powerValue = document.getElementById('powerValue');
const angleSlider = document.getElementById('angleSlider');
const angleValue = document.getElementById('angleValue');
const throwButton = document.getElementById('throwButton');
const resetButton = document.getElementById('resetButton');

// 초기화
function init() {
    // Three.js 씬 설정
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 10, 50);

    // 카메라 설정
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 8, 15);
    camera.lookAt(0, 0, 0);

    // 렌더러 설정
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 컨트롤 설정
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 30;

    // Cannon.js 물리 월드 설정
    world = new CANNON.World();
    world.gravity.set(0, -9.82, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;

    // 조명 설정
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    scene.add(directionalLight);

    // 볼링 레인 생성
    createLane();

    // 볼링 핀 생성
    createPins();

    // 볼링공 생성
    createBall();

    // 이벤트 리스너
    setupEventListeners();

    // 애니메이션 루프 시작
    animate();

    // 윈도우 리사이즈 처리
    window.addEventListener('resize', onWindowResize);
}

// 볼링 레인 생성 (Affine Transform 사용)
function createLane() {
    // 레인 바닥
    const laneGeometry = new THREE.PlaneGeometry(3, 20);
    const laneMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B4513,
        roughness: 0.3,
        metalness: 0.1
    });
    const lane = new THREE.Mesh(laneGeometry, laneMaterial);
    lane.rotation.x = -Math.PI / 2;
    lane.position.y = 0;
    lane.receiveShadow = true;
    scene.add(lane);

    // 물리 바닥
    const groundShape = new CANNON.Plane();
    const groundBody = new CANNON.Body({ mass: 0 });
    groundBody.addShape(groundShape);
    groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(groundBody);

    // 레인 경계선
    const gutterGeometry = new THREE.BoxGeometry(0.5, 0.1, 20);
    const gutterMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
    
    // 왼쪽 경계
    const leftGutter = new THREE.Mesh(gutterGeometry, gutterMaterial);
    leftGutter.position.set(-1.75, 0.05, 0);
    leftGutter.receiveShadow = true;
    scene.add(leftGutter);

    // 오른쪽 경계
    const rightGutter = new THREE.Mesh(gutterGeometry, gutterMaterial);
    rightGutter.position.set(1.75, 0.05, 0);
    rightGutter.receiveShadow = true;
    scene.add(rightGutter);

    // 레인 끝 (핀 영역)
    const pinAreaGeometry = new THREE.PlaneGeometry(3, 2);
    const pinAreaMaterial = new THREE.MeshStandardMaterial({
        color: 0x654321,
        roughness: 0.2
    });
    const pinArea = new THREE.Mesh(pinAreaGeometry, pinAreaMaterial);
    pinArea.rotation.x = -Math.PI / 2;
    pinArea.position.set(0, 0.01, -9);
    pinArea.receiveShadow = true;
    scene.add(pinArea);
}

// 볼링 핀 생성 (Matrix Transform 사용)
function createPins() {
    const pinPositions = [
        // 첫 번째 줄
        [0, 0.5, -9],
        // 두 번째 줄
        [-0.3, 0.5, -8.5],
        [0.3, 0.5, -8.5],
        // 세 번째 줄
        [-0.6, 0.5, -8],
        [0, 0.5, -8],
        [0.6, 0.5, -8],
        // 네 번째 줄
        [-0.9, 0.5, -7.5],
        [-0.3, 0.5, -7.5],
        [0.3, 0.5, -7.5],
        [0.9, 0.5, -7.5]
    ];

    pins = [];
    pinPositions.forEach((pos, index) => {
        // 3D 모델 생성
        const pinGroup = new THREE.Group();
        
        // 핀 몸체 (원뿔)
        const pinGeometry = new THREE.ConeGeometry(0.1, 0.8, 16);
        const pinMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.2,
            metalness: 0.8
        });
        const pinBody = new THREE.Mesh(pinGeometry, pinMaterial);
        pinBody.position.y = 0.4;
        pinBody.castShadow = true;
        pinGroup.add(pinBody);

        // 핀 머리 (구)
        const headGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const head = new THREE.Mesh(headGeometry, pinMaterial);
        head.position.y = 0.9;
        head.castShadow = true;
        pinGroup.add(head);

        // Matrix Transform 적용
        const matrix = new THREE.Matrix4();
        matrix.makeTranslation(pos[0], pos[1], pos[2]);
        pinGroup.applyMatrix4(matrix);
        pinGroup.position.set(pos[0], pos[1], pos[2]);

        scene.add(pinGroup);

        // 물리 바디 생성 (Rigid Body Dynamics)
        const pinShape = new CANNON.Cylinder(0.1, 0.1, 0.8, 16);
        const pinBody_physics = new CANNON.Body({ mass: 1.5 });
        pinBody_physics.addShape(pinShape);
        pinBody_physics.position.set(pos[0], pos[1] + 0.4, pos[2]);
        pinBody_physics.material = new CANNON.Material({ friction: 0.3, restitution: 0.3 });
        world.addBody(pinBody_physics);

        pins.push({
            mesh: pinGroup,
            body: pinBody_physics,
            initialPosition: new THREE.Vector3(pos[0], pos[1], pos[2]),
            knockedOver: false,
            removed: false
        });
    });
}

// 볼링공 생성
function createBall() {
    // 3D 모델
    const ballGeometry = new THREE.SphereGeometry(0.15, 32, 32);
    const ballMaterial = new THREE.MeshStandardMaterial({
        color: 0xff0000,
        roughness: 0.3,
        metalness: 0.7
    });
    bowlingBall = new THREE.Mesh(ballGeometry, ballMaterial);
    bowlingBall.position.set(0, 0.2, 8);
    bowlingBall.castShadow = true;
    scene.add(bowlingBall);

    // 물리 바디 (Rigid Body)
    const ballShape = new CANNON.Sphere(0.15);
    const ballBody = new CANNON.Body({ mass: 7 });
    ballBody.addShape(ballShape);
    ballBody.position.set(0, 0.2, 8);
    ballBody.material = new CANNON.Material({ friction: 0.1, restitution: 0.3 });
    ballBody.linearDamping = 0.4;
    ballBody.angularDamping = 0.4;
    world.addBody(ballBody);

    bowlingBall.userData.body = ballBody;
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 각도 슬라이더
    angleSlider.addEventListener('input', (e) => {
        angle = parseFloat(e.target.value);
        angleValue.textContent = angle;
    });

    // 공 던지기 버튼
    let powerInterval;
    throwButton.addEventListener('mousedown', () => {
        if (isThrowing || ballsLeft <= 0) return;
        power = 0;
        powerInterval = setInterval(() => {
            power = Math.min(power + 2, 100);
            updatePowerDisplay();
        }, 20);
    });

    throwButton.addEventListener('mouseup', () => {
        if (powerInterval) {
            clearInterval(powerInterval);
        }
        if (power > 10 && !isThrowing && ballsLeft > 0) {
            throwBall();
        }
    });

    throwButton.addEventListener('mouseleave', () => {
        if (powerInterval) {
            clearInterval(powerInterval);
        }
    });

    // 리셋 버튼
    resetButton.addEventListener('click', resetGame);
}

// 파워 표시 업데이트
function updatePowerDisplay() {
    powerBarFill.style.width = power + '%';
    powerValue.textContent = Math.round(power);
}

// 공 던지기 (Dot Product와 Cross Product 개념 활용)
function throwBall() {
    if (isThrowing) return;
    isThrowing = true;
    throwButton.disabled = true;

    const ballBody = bowlingBall.userData.body;
    
    // 각도를 라디안으로 변환
    const angleRad = (angle * Math.PI) / 180;
    
    // 방향 벡터 계산 (Dot Product 개념)
    const direction = new CANNON.Vec3(
        Math.sin(angleRad),
        0,
        -1
    );
    
    // 파워에 따른 속도 계산
    const speed = (power / 100) * 20;
    const velocity = direction.scale(speed);
    
    // 공에 힘 적용 (Cross Product는 회전에 사용 가능)
    ballBody.velocity.set(velocity.x, velocity.y, velocity.z);
    ballBody.angularVelocity.set(
        Math.sin(angleRad) * 5,
        0,
        Math.cos(angleRad) * 5
    );

    ballsLeft--;
    ballsLeftDisplay.textContent = ballsLeft;

    // 공이 멈출 때까지 대기
    setTimeout(() => {
        checkPins();
    }, 5000);
}

// 핀 체크 (Collision Detection)
function checkPins() {
    let knockedPins = 0;
    
    pins.forEach(pin => {
        // 이미 제거된 핀은 건너뛰기
        if (pin.removed) {
            return;
        }
        
        const body = pin.body;
        const mesh = pin.mesh;
        
        // 핀의 위치와 초기 위치 비교
        const currentPos = new THREE.Vector3(
            body.position.x,
            body.position.y,
            body.position.z
        );
        
        // 핀이 넘어졌는지 확인 (Collision Detection 로직)
        const distance = currentPos.distanceTo(pin.initialPosition);
        const angle = Math.abs(body.quaternion.toAxisAngle(new CANNON.Vec3())[1]);
        
        if (distance > 0.3 || angle > 0.3) {
            if (!pin.knockedOver) {
                pin.knockedOver = true;
                knockedPins++;
            }
        }
        
        // 3D 모델과 물리 바디 동기화
        mesh.position.copy(body.position);
        mesh.quaternion.copy(body.quaternion);
    });

    score += knockedPins;
    scoreDisplay.textContent = score;

    // 첫 번째 공을 던진 경우
    if (ballsLeft === 1) {
        // 모든 핀을 쓰러뜨림 (스트라이크)
        if (knockedPins === 10) {
            // 넘어진 핀 제거
            removeKnockedPins();
            setTimeout(() => {
                if (frame < 10) {
                    nextFrame();
                } else {
                    alert(`게임 종료! 최종 점수: ${score}`);
                }
            }, 2000);
        } else {
            // 일부 핀만 쓰러뜨림 - 넘어진 핀 제거하고 두 번째 공 준비
            removeKnockedPins();
            setTimeout(() => {
                isThrowing = false;
                throwButton.disabled = false;
                resetBall(); // 공만 리셋
                // UI에 안내 메시지 표시
                showMessage('두 번째 공을 던지세요!');
            }, 2000);
        }
    } 
    // 두 번째 공을 던진 경우
    else if (ballsLeft === 0) {
        // 모든 남은 핀을 쓰러뜨림 (스페어)
        if (knockedPins === pins.filter(p => !p.removed).length) {
            showMessage('스페어!');
        }
        
        // 넘어진 핀 제거
        removeKnockedPins();
        
        setTimeout(() => {
            if (frame < 10) {
                nextFrame();
            } else {
                alert(`게임 종료! 최종 점수: ${score}`);
            }
        }, 2000);
    }
}

// 넘어진 핀 제거 함수
function removeKnockedPins() {
    pins.forEach(pin => {
        if (pin.knockedOver && !pin.removed) {
            pin.removed = true;
            // 3D 모델 숨기기
            pin.mesh.visible = false;
            // 물리 바디 제거
            world.removeBody(pin.body);
        }
    });
}

// 메시지 표시 함수
function showMessage(text) {
    // 기존 메시지 제거
    const existingMsg = document.getElementById('gameMessage');
    if (existingMsg) {
        existingMsg.remove();
    }
    
    // 새 메시지 생성
    const message = document.createElement('div');
    message.id = 'gameMessage';
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 20px 40px;
        border-radius: 10px;
        font-size: 24px;
        font-weight: bold;
        z-index: 1000;
        pointer-events: none;
        animation: fadeOut 2s forwards;
    `;
    
    // CSS 애니메이션 추가
    if (!document.getElementById('messageStyle')) {
        const style = document.createElement('style');
        style.id = 'messageStyle';
        style.textContent = `
            @keyframes fadeOut {
                0% { opacity: 1; }
                70% { opacity: 1; }
                100% { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(message);
    
    // 2초 후 제거
    setTimeout(() => {
        if (message.parentNode) {
            message.remove();
        }
    }, 2000);
}

// 다음 프레임
function nextFrame() {
    frame++;
    frameDisplay.textContent = frame;
    ballsLeft = 2;
    ballsLeftDisplay.textContent = ballsLeft;
    
    // 공 리셋
    resetBall();
    
    // 핀 리셋
    resetPins();
    
    isThrowing = false;
    throwButton.disabled = false;
    power = 0;
    updatePowerDisplay();
}

// 공 리셋
function resetBall() {
    const ballBody = bowlingBall.userData.body;
    ballBody.position.set(0, 0.2, 8);
    ballBody.velocity.set(0, 0, 0);
    ballBody.angularVelocity.set(0, 0, 0);
    ballBody.quaternion.set(0, 0, 0, 1);
    bowlingBall.position.copy(ballBody.position);
    bowlingBall.quaternion.copy(ballBody.quaternion);
}

// 핀 리셋
function resetPins() {
    pins.forEach(pin => {
        // 제거된 핀도 다시 복원
        if (pin.removed) {
            pin.removed = false;
            pin.mesh.visible = true;
            
            // 물리 바디 다시 생성
            const pinShape = new CANNON.Cylinder(0.1, 0.1, 0.8, 16);
            const pinBody_physics = new CANNON.Body({ mass: 1.5 });
            pinBody_physics.addShape(pinShape);
            pinBody_physics.position.set(
                pin.initialPosition.x,
                pin.initialPosition.y + 0.4,
                pin.initialPosition.z
            );
            pinBody_physics.material = new CANNON.Material({ friction: 0.3, restitution: 0.3 });
            world.addBody(pinBody_physics);
            pin.body = pinBody_physics;
        }
        
        const body = pin.body;
        const mesh = pin.mesh;
        
        body.position.set(
            pin.initialPosition.x,
            pin.initialPosition.y + 0.4,
            pin.initialPosition.z
        );
        body.velocity.set(0, 0, 0);
        body.angularVelocity.set(0, 0, 0);
        body.quaternion.set(0, 0, 0, 1);
        
        mesh.position.copy(pin.initialPosition);
        mesh.quaternion.set(0, 0, 0, 1);
        
        pin.knockedOver = false;
    });
}

// 게임 리셋
function resetGame() {
    score = 0;
    frame = 1;
    ballsLeft = 2;
    scoreDisplay.textContent = score;
    frameDisplay.textContent = frame;
    ballsLeftDisplay.textContent = ballsLeft;
    
    resetBall();
    resetPins();
    
    isThrowing = false;
    throwButton.disabled = false;
    power = 0;
    angle = 0;
    angleSlider.value = 0;
    angleValue.textContent = 0;
    updatePowerDisplay();
}

// 애니메이션 루프
function animate() {
    requestAnimationFrame(animate);

    // 물리 시뮬레이션 업데이트
    world.step(1/60);

    // 볼링공 동기화
    if (bowlingBall && bowlingBall.userData.body) {
        const body = bowlingBall.userData.body;
        bowlingBall.position.copy(body.position);
        bowlingBall.quaternion.copy(body.quaternion);
    }

    // 핀 동기화 (제거되지 않은 핀만)
    pins.forEach(pin => {
        if (!pin.removed) {
            pin.mesh.position.copy(pin.body.position);
            pin.mesh.quaternion.copy(pin.body.quaternion);
        }
    });

    // 컨트롤 업데이트
    controls.update();

    // 렌더링
    renderer.render(scene, camera);
}

// 윈도우 리사이즈
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 전역 에러 핸들러
window.addEventListener('error', (event) => {
    console.error('전역 에러:', event.error);
    if (event.error && event.error.message) {
        console.error('에러 메시지:', event.error.message);
        console.error('에러 스택:', event.error.stack);
    }
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('처리되지 않은 Promise 거부:', event.reason);
});

// 게임 시작 (에러 핸들링 포함)
try {
    init();
    console.log('게임 초기화 완료');
} catch (error) {
    console.error('게임 초기화 실패:', error);
    alert('게임을 로드하는 중 오류가 발생했습니다. 브라우저 콘솔(F12)을 확인해주세요.\n\n오류: ' + error.message);
}

