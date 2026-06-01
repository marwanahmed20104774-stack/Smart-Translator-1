const openCamBtn = document.getElementById('open-cam-btn');
const closeCamBtn = document.getElementById('close-cam-btn');
const captureBtn = document.getElementById('capture-btn');
const cameraContainer = document.getElementById('camera-container');
const webcam = document.getElementById('webcam');
const canvas = document.getElementById('canvas');
const textInput = document.getElementById('text-input');
const translateBtn = document.getElementById('translate-btn');
const textOutput = document.getElementById('text-output');
const langFrom = document.getElementById('lang-from');
const langTo = document.getElementById('lang-to');

let stream = null;

// تشغيل الكاميرا
openCamBtn.addEventListener('click', async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        webcam.srcObject = stream;
        cameraContainer.classList.remove('hidden');
    } catch (err) {
        alert("لا يمكن فتح الكاميرا: " + err.message);
    }
});

// إغلاق الكاميرا
closeCamBtn.addEventListener('click', stopCamera);

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
    cameraContainer.classList.add('hidden');
}

// التقاط الصورة
captureBtn.addEventListener('click', () => {
    const context = canvas.getContext('2d');
    canvas.width = webcam.videoWidth;
    canvas.height = webcam.videoHeight;
    context.drawImage(webcam, 0, 0, canvas.width, canvas.height);
    
    // نص افتراضي مؤقت
    textInput.value = "Bonjour"; 
    stopCamera();
});

// وظيفة الترجمة الاحترافية باستخدام سيرفر جوجل
translateBtn.addEventListener('click', async () => {
    const inputText = textInput.value.trim();
    let fromLang = langFrom.value;
    const toLang = langTo.value;

    if (inputText === "") {
        textOutput.innerText = "Please enter some text first.";
        return;
    }

    textOutput.innerText = "Translating...";

    // إذا اختار المستخدم Auto Detect، نخبر جوجل بأن يتعرف تلقائياً بوضع قيمة فارغة أو 'auto'
    if (fromLang === "auto") {
        fromLang = "auto";
    }
    
    // رابط سيرفر ترجمة جوجل المجاني والذكي جداً
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${fromLang}&tl=${toLang}&dt=t&q=${encodeURIComponent(inputText)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        
        // استخراج النص المترجم من هيكل بيانات جوجل
        if (data && data[0]) {
            let translatedText = "";
            // جوجل بيقسم النصوص الطويلة لمصفوفات، هنا بنجمعها كلها عشان تظهر كاملة
            data[0].forEach(sentence => {
                if (sentence[0]) {
                    translatedText += sentence[0];
                }
            });
            textOutput.innerText = translatedText;
        } else {
            textOutput.innerText = "حدث خطأ أثناء قراءة الترجمة.";
        }
    } catch (error) {
        textOutput.innerText = "فشل الاتصال بسيرفر الترجمة، تأكد من الإنترنت.";
        console.error(error);
    }
});