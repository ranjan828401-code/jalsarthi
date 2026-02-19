const express = require('express');
const router = express.Router();

// Pump flow rates in liters per hour
const PUMP_FLOW_RATES = {
    '0.5hp': 3000,
    '1hp': 5500,
    '2hp': 10000,
    '3hp': 15000,
    '5hp': 22000,
    '7.5hp': 30000
};

// Efficiency factors (ratio of useful water vs. pumped)
const METHOD_EFFICIENCY = {
    flood: 0.45,
    sprinkler: 0.75,
    drip: 0.90
};

// Method recommended water (liters/acre for typical crop)
const METHOD_RECOMMENDED = {
    flood: 120000,
    sprinkler: 80000,
    drip: 55000
};

// Electricity cost and CO2 per kWh
const ELECTRICITY_COST = 4.5; // ₹ per kWh
const CO2_PER_KWH = 0.82; // kg CO2 per kWh

// Pump power in kW
const PUMP_POWER_KW = {
    '0.5hp': 0.37,
    '1hp': 0.75,
    '2hp': 1.49,
    '3hp': 2.24,
    '5hp': 3.73,
    '7.5hp': 5.59
};

router.post('/', (req, res) => {
    const {
        duration = 2,       // hours
        pump = '1hp',
        method = 'flood',   // flood | sprinkler | drip
        landSize = 1        // acres
    } = req.body;

    const flowRate = PUMP_FLOW_RATES[pump] || 5500;
    const powerKw = PUMP_POWER_KW[pump] || 0.75;
    const efficiency = METHOD_EFFICIENCY[method] || 0.45;
    const recommended = (METHOD_RECOMMENDED[method] || 80000) * landSize;

    const totalPumped = flowRate * duration;
    const effectiveWater = Math.round(totalPumped * efficiency);
    const energyUsed = Math.round(powerKw * duration * 10) / 10;
    const electricityCost = Math.round(energyUsed * ELECTRICITY_COST);
    const co2Emitted = Math.round(energyUsed * CO2_PER_KWH * 10) / 10;

    // Comparison with drip
    const dripWater = (METHOD_RECOMMENDED.drip * landSize);
    const waterSavingVsDrip = Math.max(0, effectiveWater - dripWater);
    const waterSavingPercent = Math.round((waterSavingVsDrip / effectiveWater) * 100);

    // Over/under irrigation
    const irrigationStatus = effectiveWater > recommended * 1.2
        ? 'over'
        : effectiveWater < recommended * 0.7
            ? 'under'
            : 'optimal';

    const statusMessages = {
        over: {
            en: `Over-irrigation! You're using ${Math.round((effectiveWater - recommended) / 1000)}K liters extra. This wastes water and can damage roots.`,
            hi: `अधिक सिंचाई! आप ${Math.round((effectiveWater - recommended) / 1000)}K लीटर अतिरिक्त उपयोग कर रहे हैं। यह पानी बर्बाद करता है।`
        },
        under: {
            en: 'Under-irrigation! Your crops may suffer from water stress.',
            hi: 'कम सिंचाई! आपकी फसल को पानी की कमी हो सकती है।'
        },
        optimal: {
            en: 'Optimal irrigation! Your water usage is well-balanced.',
            hi: 'सही सिंचाई! आपका पानी उपयोग संतुलित है।'
        }
    };

    res.json({
        success: true,
        input: { duration, pump, method, landSize },
        results: {
            waterPumped: totalPumped,
            waterUsed: effectiveWater,
            recommended,
            irrigationStatus,
            statusMessage: statusMessages[irrigationStatus],
            energyUsed,
            electricityCost,
            co2Emitted,
            waterSavingVsDrip,
            waterSavingPercent
        },
        dripComparison: {
            savingsLiters: waterSavingVsDrip,
            savingsPercent: waterSavingPercent,
            savingsRupees: Math.round(waterSavingVsDrip * 0.002), // approximate water cost
            messageHindi: `ड्रिप सिंचाई से साल में ${waterSavingPercent}% पानी बच सकता है।`
        }
    });
});

module.exports = router;
