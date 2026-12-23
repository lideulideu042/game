
const cryImages = [
    new Image(),
    new Image()
];

const startBackground = new Image();

let screenMode = "title";

let confirmButton = {
    x: 0,
    y: 0,
    width: 0,
    height: 0
};

let mouseX = -1;
let mouseY = -1;


// 배경 설정
let backgroundX = 0;
let backgroundDirection = 1;

const backgroundSpeed = 0.1;
const backgroundScale = 1.5;


// 이미지 로딩
export function loadStartScreen() {

    return Promise.all([

        new Promise((resolve, reject) => {
            cryImages[0].onload = resolve;
            cryImages[0].onerror = () => reject(
                new Error("cry1 이미지 로딩 실패")
            );

            cryImages[0].src = "images/player/cry1.png";
        }),

        new Promise((resolve, reject) => {
            cryImages[1].onload = resolve;
            cryImages[1].onerror = () => reject(
                new Error("cry2 이미지 로딩 실패")
            );

            cryImages[1].src = "images/player/cry2.png";
        }),

        new Promise((resolve, reject) => {
            startBackground.onload = resolve;
            startBackground.onerror = () => reject(
                new Error("시작 배경 이미지 로딩 실패")
            );

            startBackground.src = "images/background/startbg.png";
        })
    ]);
}


// 버튼 그리기
function drawButton(ctx, centerX, y, text) {

    confirmButton.width = 190;
    confirmButton.height = 58;

    confirmButton.x = centerX - confirmButton.width / 2;
    confirmButton.y = y;

    // 마우스가 버튼 위에 있는지 확인
    const isHovered =
        mouseX >= confirmButton.x &&
        mouseX <= confirmButton.x + confirmButton.width &&
        mouseY >= confirmButton.y &&
        mouseY <= confirmButton.y + confirmButton.height;

    // 마우스 올렸을 때 색상 변경
    if (isHovered) {
        ctx.fillStyle = "#31576A";
    } else {
        ctx.fillStyle = "white";
    }

    ctx.beginPath();

    ctx.roundRect(
        confirmButton.x,
        confirmButton.y,
        confirmButton.width,
        confirmButton.height,
        16
    );

    ctx.fill();

    // 버튼 테두리
    ctx.strokeStyle = "#31576A";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 버튼 글씨
    ctx.fillStyle = isHovered ? "white" : "#31576A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '25px "MyGameFont", sans-serif';

    ctx.fillText(
        text,
        centerX,
        y + confirmButton.height / 2
    );
}


// 마우스 위치 업데이트
export function updateStartScreenMouse(event, canvas) {

    const rect = canvas.getBoundingClientRect();

    mouseX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    mouseY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);
}


// 버튼 클릭 처리
export function handleStartScreenClick(event, canvas) {

    if (screenMode === "countdown") return;

    updateStartScreenMouse(event, canvas);

    if (
        mouseX >= confirmButton.x &&
        mouseX <= confirmButton.x + confirmButton.width &&
        mouseY >= confirmButton.y &&
        mouseY <= confirmButton.y + confirmButton.height
    ) {

        if (screenMode === "title") {

            screenMode = "instructions";

        } else if (screenMode === "instructions") {

            // chapter1.js에 카운트다운 시작을 알림
            screenMode = "countdown";
        }
    }
}


// 배경 그리기
function drawStartBackground(ctx, canvas) {

    const backgroundHeight =
        canvas.height * backgroundScale;

    const backgroundWidth =
        startBackground.width *
        (backgroundHeight / startBackground.height);

    const maxMove = Math.max(
        0,
        backgroundWidth - canvas.width
    );

    backgroundX += backgroundSpeed * backgroundDirection;

    if (backgroundX >= maxMove) {
        backgroundX = maxMove;
        backgroundDirection = -1;
    }

    if (backgroundX <= 0) {
        backgroundX = 0;
        backgroundDirection = 1;
    }

    ctx.drawImage(
        startBackground,
        -backgroundX,
        (canvas.height - backgroundHeight) / 2,
        backgroundWidth,
        backgroundHeight
    );
}


// 치이카와 그리기
function drawChiikawa(ctx, canvas, timestamp) {

    const frameIndex =
        Math.floor(timestamp / 500) % 2;

    const image = cryImages[frameIndex];

    const imageSize = Math.min(
        canvas.height * 0.75,
        canvas.width * 0.48
    );

    const x =
        canvas.width * 0.73 - imageSize / 2;

    const y =
        canvas.height * 0.57 - imageSize / 2;

    ctx.drawImage(
        image,
        x,
        y,
        imageSize,
        imageSize
    );
}


// 제목 화면
function drawTitleScreen(ctx, canvas, timestamp) {

    const leftCenterX = canvas.width * 0.27;

    ctx.fillStyle = "#31576A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 작은 제목
    ctx.font = '30px "MyGameFont", sans-serif';

    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";

    ctx.strokeText(
        "치이카와의",
        leftCenterX,
        canvas.height * 0.20
    );

    ctx.fillText(
        "치이카와의",
        leftCenterX,
        canvas.height * 0.20
    );

    // 큰 제목
    ctx.font = 'bold 65px "MyGameFont", sans-serif';

    ctx.strokeStyle = "white";
    ctx.lineWidth = 6;

    ctx.strokeText(
        "등교 탈출",
        leftCenterX,
        canvas.height * 0.32
    );

    ctx.fillText(
        "등교 탈출",
        leftCenterX,
        canvas.height * 0.32
    );

    // 소개 문구
    ctx.font = '22px "MyGameFont", sans-serif';

    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;

    ctx.strokeText(
        "지각 위기의 치이카와!",
        leftCenterX,
        canvas.height * 0.43
    );

    ctx.fillText(
        "지각 위기의 치이카와!",
        leftCenterX,
        canvas.height * 0.43
    );

    ctx.font = '18px "MyGameFont", sans-serif';

    ctx.strokeText(
        "장애물을 피하고 무사히 학교에 도착하자!",
        leftCenterX,
        canvas.height * 0.49
    );

    ctx.fillText(
        "장애물을 피하고 무사히 학교에 도착하자!",
        leftCenterX,
        canvas.height * 0.49
    );

    // 시작 버튼
    drawButton(
        ctx,
        leftCenterX,
        canvas.height * 0.68,
        "시작하기"
    );

    drawChiikawa(ctx, canvas, timestamp);
}


// 조작 설명 화면
function drawInstructionScreen(ctx, canvas, timestamp) {

    const leftCenterX = canvas.width * 0.27;

    ctx.fillStyle = "#31576A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 설명 제목
    ctx.font = 'bold 38px "MyGameFont", sans-serif';

    ctx.strokeStyle = "white";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";

    ctx.strokeText(
        "조작 방법",
        leftCenterX,
        canvas.height * 0.18
    );

    ctx.fillText(
        "조작 방법",
        leftCenterX,
        canvas.height * 0.18
    );

    // 조작 설명
    ctx.font = '23px "MyGameFont", sans-serif';

    const instructions = [
        "↑ 방향키 : 점프",
        "↓ 방향키 : 슬라이드",
        "ESC : 일시정지",
        "SPACE : 대화 넘기기"
    ];

    instructions.forEach((text, index) => {

        ctx.strokeText(
            text,
            leftCenterX,
            canvas.height * 0.29 + index * 43
        );

        ctx.fillText(
            text,
            leftCenterX,
            canvas.height * 0.29 + index * 43
        );
    });

    // 게임 규칙
    ctx.font = '20px "MyGameFont", sans-serif';

    ctx.strokeText(
        "제한 시간 : 80초",
        leftCenterX,
        canvas.height * 0.51
    );

    ctx.fillText(
        "제한 시간 : 80초",
        leftCenterX,
        canvas.height * 0.51
    );

    ctx.strokeText(
        "목표 거리 : 1000m",
        leftCenterX,
        canvas.height * 0.56
    );

    ctx.fillText(
        "목표 거리 : 1000m",
        leftCenterX,
        canvas.height * 0.56
    );

    // 확인 버튼
    drawButton(
        ctx,
        leftCenterX,
        canvas.height * 0.68,
        "확인"
    );

    drawChiikawa(ctx, canvas, timestamp);
}


// 시작 화면 전체 그리기
export function drawStartScreen(ctx, canvas, timestamp) {

    // 확인 버튼을 누르면 chapter1.js로 제어를 넘김
    if (screenMode === "countdown") {
        return true;
    }

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawStartBackground(ctx, canvas);

    if (screenMode === "title") {

        drawTitleScreen(ctx, canvas, timestamp);
        return false;
    }

    if (screenMode === "instructions") {

        drawInstructionScreen(ctx, canvas, timestamp);
        return false;
    }

    return false;
}
