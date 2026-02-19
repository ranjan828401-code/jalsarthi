# 🌾💧 JalSarthi+ — Smart Irrigation & Scheme Advisor

> **जल है तो कल है** — A rural digital assistant for water-smart farming

[![Railway Deploy](https://img.shields.io/badge/Deploy-Railway-blueviolet)](https://railway.app)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

---

## 🎯 Mission

Empowering Indian farmers with:
- 💧 Water-efficient irrigation guidance
- 🏛 Government scheme awareness (PM-KISAN, PMKSY, Kusum & more)
- 🌦 Voice-based Hindi weather advisory
- 🤖 Hindi voice chatbot support
- 📶 Offline accessibility

Designed specifically for **low digital literacy users** in rural India.

---

## 📱 Features

| Feature | Description |
|---------|-------------|
| 🧑‍🌾 Farmer Profile | Personalized advice based on crop, soil, land size |
| 🌦 Weather Forecast | Real-time 7-day forecast with Hindi voice advisory |
| 🌾 Irrigation Advisory | ET-based water recommendations per crop & growth stage |
| 💧 Water Simulator | Calculate water usage, savings, energy & CO₂ |
| 🏛 Scheme Recommender | 5 govt schemes with eligibility & apply links |
| 🤖 Hindi Voice Chatbot | Speak or type in Hindi — voice replies included |
| 🌍 Multilingual | Hindi & English support |
| 🔔 Smart Alerts | Rain, heatwave, scheme deadline alerts |
| 📶 Offline Mode | Service worker caching for rural connectivity |

---

## 🏗 Tech Stack

- **Frontend:** Vanilla HTML, CSS (Glassmorphism), JavaScript
- **Backend:** Node.js + Express
- **APIs:** OpenWeatherMap, Web Speech API (TTS + STT)
- **Database:** JSON-based (schemes + crops data)
- **Deploy:** Railway

---

## 🚀 Running Locally

```bash
git clone https://github.com/YOUR_USERNAME/jalsarthi-plus.git
cd jalsarthi-plus
npm install
```

Create a `.env` file:
```env
OPENWEATHER_API_KEY=your_key_here
PORT=3000
```

Get a free API key at [openweathermap.org](https://openweathermap.org/api).

```bash
node server.js
```

Open → **http://localhost:3000**

---

## ☁️ Deploy on Railway

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variable: `OPENWEATHER_API_KEY=your_key`
4. Done — Railway auto-detects Node.js and deploys! 🚀

---

## 🏆 Government Schemes Covered

- **PM-KISAN** — ₹6,000/year income support
- **PMKSY** — 55% subsidy on drip/sprinkler irrigation
- **Atal Bhujal Yojana** — Groundwater management grants
- **PM Kusum** — 60% subsidy on solar pumps
- **MGNREGA** — 100 days wage employment guarantee

---

## 🎯 Impact Potential

- ~150 million farmers in India
- ~86% are small & marginal farmers
- Even 5% adoption → **7.5 million farmers** with better water management

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

*Built with ❤️ for rural India's water future 🌊🌾*
