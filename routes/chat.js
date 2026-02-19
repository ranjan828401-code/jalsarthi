const express = require('express');
const router = express.Router();

// Rule-based responses in Hindi and English
const responses = [
    {
        keywords: ['सिंचाई', 'irrigation', 'water', 'पानी', 'irrigate', 'sinchaaee', 'sinchayee'],
        response: {
            hi: 'आपकी फसल और मिट्टी के अनुसार सिंचाई की सलाह: गेहूं के लिए रबी सीजन में 4-6 बार सिंचाई करें। प्रत्येक सिंचाई में लगभग 5-6 सेंटीमीटर पानी दें। ड्रिप सिंचाई से 40-50% पानी बचाया जा सकता है।',
            en: 'Irrigation advice: Wheat needs 4-6 irrigations in Rabi season. Give 5-6 cm water per irrigation. Drip irrigation can save 40-50% water.'
        }
    },
    {
        keywords: ['मौसम', 'weather', 'barish', 'बारिश', 'rain', 'tापमान', 'temperature'],
        response: {
            hi: 'आज के मौसम की जानकारी के लिए मौसम अनुभाग पर जाएं। वहाँ आपको 7 दिनों का पूर्वानुमान और हिंदी में आवाज सलाह मिलेगी।',
            en: 'Visit the Weather section for today\'s forecast. You\'ll find 7-day forecast and Hindi voice advisory there.'
        }
    },
    {
        keywords: ['pmkisan', 'pm-kisan', 'पीएम किसान', 'किसान', 'samman', 'सम्मान', '6000', 'kisan'],
        response: {
            hi: 'पीएम-किसान योजना: सभी किसानों को प्रति वर्ष ₹6000 मिलते हैं (तीन किश्तों में ₹2000)। आवेदन के लिए आधार कार्ड, भूमि रिकॉर्ड और बैंक खाता चाहिए। pmkisan.gov.in पर जाएं।',
            en: 'PM-KISAN scheme: All farmers get ₹6000 per year (₹2000 per installment). Need Aadhaar, land records, bank account. Visit pmkisan.gov.in'
        }
    },
    {
        keywords: ['pmksy', 'sinchaaee yojana', 'सिंचाई योजना', 'krishi', 'कृषि', 'drip', 'ड्रिप'],
        response: {
            hi: 'पीएम कृषि सिंचाई योजना (PMKSY): ड्रिप और स्प्रिंकलर सिंचाई पर 55% सब्सिडी मिलती है। आवेदन के लिए pmksy.gov.in पर जाएं या नजदीकी कृषि विभाग से संपर्क करें।',
            en: 'PMKSY: 55% subsidy on drip and sprinkler irrigation. Apply at pmksy.gov.in or contact your district agriculture office.'
        }
    },
    {
        keywords: ['solar', 'सोलर', 'kusum', 'कुसुम', 'pump', 'पंप', 'bijli', 'ऊर्जा'],
        response: {
            hi: 'पीएम कुसुम योजना: सोलर पंप पर 60% सब्सिडी (30% केंद्र + 30% राज्य)। बिजली बिल शून्य होगा और अतिरिक्त बिजली बेच सकते हैं। mnre.gov.in पर जाएं।',
            en: 'PM Kusum: 60% subsidy on solar pumps (30% central + 30% state). Zero electricity bill, can sell surplus power. Visit mnre.gov.in'
        }
    },
    {
        keywords: ['mgnrega', 'मनरेगा', 'rojgar', 'रोजगार', 'job card', 'मजदूरी', 'employment'],
        response: {
            hi: 'मनरेगा: ग्रामीण परिवारों को 100 दिन मजदूरी की गारंटी। खेत तालाब, कुआँ, सिंचाई नाली बनाने के लिए उपयोग करें। ग्राम पंचायत से जॉब कार्ड बनवाएं।',
            en: 'MGNREGA: 100 days wage guarantee for rural families. Use for farm pond, well, irrigation channel. Get job card from Gram Panchayat.'
        }
    },
    {
        keywords: ['subsidy', 'सब्सिडी', 'scheme', 'योजना', 'yojana', 'government', 'सरकार', 'grant'],
        response: {
            hi: 'सरकारी योजनाओं की जानकारी: PM-KISAN (₹6000/वर्ष), PMKSY (ड्रिप पर 55% सब्सिडी), PM Kusum (सोलर पंप 60% सब्सिडी), MGNREGA (100 दिन रोजगार)। सरकारी योजनाएँ अनुभाग में विस्तार से देखें।',
            en: 'Government schemes: PM-KISAN (₹6000/year), PMKSY (55% drip subsidy), PM Kusum (60% solar subsidy), MGNREGA (100 days employment). Check Schemes section for details.'
        }
    },
    {
        keywords: ['wheat', 'गेहूं', 'gehu', 'gehun'],
        response: {
            hi: 'गेहूं की सिंचाई: सही समय पर 4-6 बार सिंचाई करें। बुवाई के बाद (21 दिन), कल्ले निकलते समय, बाली आने से पहले और दाना भरते समय सिंचाई जरूरी है। प्रति एकड़ 18 इंच पानी की जरूरत है।',
            en: 'Wheat irrigation: 4-6 irrigations at right time. After sowing (21 days), at tillering, before ear emergence, and grain filling. 18 inches water per acre needed.'
        }
    },
    {
        keywords: ['rice', 'धान', 'dhan', 'chawal'],
        response: {
            hi: 'धान की सिंचाई: धान को अधिक पानी चाहिए। रोपाई के बाद खेत में 5 सेंटीमीटर पानी रखें। SRI विधि से 30% पानी बचाया जा सकता है।',
            en: 'Rice irrigation: Rice needs more water. Keep 5cm water in field after transplanting. SRI method can save 30% water.'
        }
    },
    {
        keywords: ['document', 'documents', 'कागज', 'दस्तावेज', 'aadhaar', 'आधार', 'apply', 'आवेदन'],
        response: {
            hi: 'किसान योजनाओं के लिए जरूरी दस्तावेज: 1) आधार कार्ड, 2) भूमि रिकॉर्ड (खसरा/खतौनी), 3) बैंक खाता विवरण, 4) जाति प्रमाण पत्र (यदि लागू हो), 5) मोबाइल नंबर।',
            en: 'Documents needed: 1) Aadhaar Card, 2) Land Records (Khasra/Khatauni), 3) Bank Account details, 4) Caste Certificate (if applicable), 5) Mobile number.'
        }
    },
    {
        keywords: ['drip', 'ड्रिप', 'sprinkler', 'स्प्रिंकलर', 'micro irrigation', 'सूक्ष्म सिंचाई'],
        response: {
            hi: 'ड्रिप सिंचाई के फायदे: 40-60% पानी की बचत, खरपतवार कम होता है, फसल की उपज 20-30% बढ़ती है। सरकार से 55% सब्सिडी मिलती है। एक एकड़ के लिए लागत लगभग ₹35,000-50,000।',
            en: 'Drip irrigation benefits: 40-60% water saving, less weeds, 20-30% higher yield. 55% government subsidy available. Cost ~₹35,000-50,000 per acre.'
        }
    },
    {
        keywords: ['help', 'help me', 'मदद', 'जानकारी', 'information', 'kya', 'क्या', 'how', 'कैसे', 'batao'],
        response: {
            hi: 'मैं आपकी इन विषयों में मदद कर सकता हूँ: सिंचाई सलाह, मौसम जानकारी, सरकारी योजनाएँ (PM-KISAN, PMKSY, Kusum), पानी की बचत, फसल सुझाव। क्या जानना चाहते हैं?',
            en: 'I can help with: Irrigation advice, weather info, government schemes (PM-KISAN, PMKSY, Kusum), water saving, crop suggestions. What would you like to know?'
        }
    }
];

const defaultResponse = {
    hi: 'माफ करें, मैं आपकी बात पूरी तरह नहीं समझ पाया। आप सिंचाई, मौसम, सरकारी योजनाएँ, या पानी की बचत के बारे में पूछ सकते हैं।',
    en: 'Sorry, I didn\'t fully understand. You can ask about irrigation, weather, government schemes, or water saving.'
};

router.post('/', (req, res) => {
    const { message = '', language = 'hi' } = req.body;
    const msgLower = message.toLowerCase();

    let matchedResponse = null;

    for (const r of responses) {
        if (r.keywords.some(k => msgLower.includes(k.toLowerCase()))) {
            matchedResponse = r.response;
            break;
        }
    }

    const responseText = matchedResponse
        ? (matchedResponse[language] || matchedResponse.hi)
        : (defaultResponse[language] || defaultResponse.hi);

    res.json({
        success: true,
        response: responseText,
        language
    });
});

module.exports = router;
