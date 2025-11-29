// --- 1. CẤU HÌNH KẾT NỐI GOOGLE SHEETS ---

const API_URL = "https://script.google.com/macros/s/AKfycbyQzGlsFWOAOwOehlVx0vZl_oQddBitbM50MbSx035FXk3fmn1BXGvgVQmg6R9uXK-W/exec";

let flashcards = [];
let currentIndex = 0;
let score = 0;

// --- 2. HÀM TẢI DỮ LIỆU TỪ MẠNG ---
async function loadData() {
    // Hiện thông báo đang tải (cho người dùng biết)
    document.getElementById('cardTerm').innerText = "Đang tải dữ liệu...";
    document.getElementById('cardDef').innerText = "Vui lòng đợi chút...";

    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        // Cập nhật dữ liệu vào biến flashcards
        flashcards = data;

        // Nếu tải xong mà có dữ liệu thì hiện thẻ đầu tiên
        if (flashcards.length > 0) {
            renderCard();
        } else {
            document.getElementById('cardTerm').innerText = "Sheet trống!";
        }
    } catch (error) {
        console.error("Lỗi:", error);
        document.getElementById('cardTerm').innerText = "Lỗi kết nối!";
        document.getElementById('cardDef').innerText = "Kiểm tra lại đường link Sheets.";
    }
}

// --- 3. CÁC CHỨC NĂNG CŨ (GIỮ NGUYÊN) ---

function renderCard() {
    if (flashcards.length === 0) return;
    const card = flashcards[currentIndex];
    document.getElementById('cardTerm').innerText = card.term;
    document.getElementById('cardType').innerText = card.type;
    document.getElementById('cardDef').innerText = card.def;
    document.getElementById('cardEx').innerText = `"${card.ex}"`;
    document.getElementById('progressText').innerText = `Thẻ ${currentIndex + 1} / ${flashcards.length}`;
}

function nextCard() {
    if (flashcards.length === 0) return;
    currentIndex = (currentIndex + 1) % flashcards.length;
    renderCard();
}

function prevCard() {
    if (flashcards.length === 0) return;
    currentIndex = (currentIndex - 1 + flashcards.length) % flashcards.length;
    renderCard();
}

function speak(e) {
    e.stopPropagation();
    if (flashcards.length === 0) return;
    const text = flashcards[currentIndex].term;
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = 'en-US';
    window.speechSynthesis.speak(ut);
}

// --- 4. PHẦN QUIZ (CẬP NHẬT LẠI CHÚT ĐỂ KHÔNG BỊ LỖI KHI CHƯA TẢI XONG) ---
function generateQuiz() {
    if (flashcards.length < 4) {
        document.getElementById('quizQuestion').innerText = "Đang tải hoặc không đủ 4 từ để thi...";
        return;
    }
    // ... (Phần còn lại của hàm generateQuiz giữ nguyên như cũ) ...
    // Bạn copy lại đoạn logic random quiz ở bài trước vào đây nhé
    const correctIndex = Math.floor(Math.random() * flashcards.length);
    const correctCard = flashcards[correctIndex];
    document.getElementById('quizQuestion').innerText = correctCard.def;

    let options = [correctCard];
    while (options.length < 4) {
        let randomCard = flashcards[Math.floor(Math.random() * flashcards.length)];
        if (!options.includes(randomCard)) options.push(randomCard);
    }
    options.sort(() => Math.random() - 0.5);

    const optionsDiv = document.getElementById('quizOptions');
    optionsDiv.innerHTML = '';

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt.term;
        btn.onclick = function() {
            if (opt.term === correctCard.term) {
                btn.classList.add('correct');
                score += 10;
                document.getElementById('score').innerText = score;
                setTimeout(generateQuiz, 1000); 
            } else {
                btn.classList.add('wrong');
                document.querySelectorAll('.option-btn').forEach(b => {
                    if(b.innerText === correctCard.term) b.classList.add('correct');
                });
            }
        };
        optionsDiv.appendChild(btn);
    });
}

// --- XỬ LÝ CHUYỂN TAB ---
function switchTab(tabName) {
    document.querySelectorAll('.section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
    if(tabName === 'quiz') generateQuiz();
}

// --- KHỞI CHẠY ---
// Thay vì dùng renderCard(), ta gọi hàm loadData() để bắt đầu tải từ Sheets
loadData();