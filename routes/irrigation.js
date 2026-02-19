const express = require('express');
const router = express.Router();
const crops = require('../data/crops.json');

router.post('/', (req, res) => {
    const { crop = 'wheat', soil = 'loamy', stage = 'vegetative', landSize = 1, rainProb = 20, temp = 30 } = req.body;

    const cropData = crops[crop] || crops.wheat;
    const stageData = cropData.stages[stage] || Object.values(cropData.stages)[1];
    const soilFactor = cropData.soilWaterFactor[soil] || 1.0;

    // Base water requirement in inches per acre
    let baseWater = stageData.water * soilFactor;

    // Adjust for temperature
    if (temp > 38) baseWater *= 1.2;
    else if (temp < 20) baseWater *= 0.8;

    // Adjust for rain
    if (rainProb > 70) baseWater *= 0.1;
    else if (rainProb > 50) baseWater *= 0.4;
    else if (rainProb > 30) baseWater *= 0.7;

    const waterPerAcre = Math.round(baseWater * landSize * 100) / 100;
    const waterLiters = Math.round(waterPerAcre * 100000); // 1 inch/acre ≈ 100,000 liters

    // Calculate best irrigation time
    let bestTime, bestTimeHindi, alert = null, alertHindi = null;
    if (temp > 35) {
        bestTime = 'Early morning (5-7 AM) or evening (6-8 PM)';
        bestTimeHindi = 'सुबह जल्दी (5-7 बजे) या शाम (6-8 बजे)';
    } else {
        bestTime = 'Morning (6-9 AM)';
        bestTimeHindi = 'सुबह (6-9 बजे)';
    }

    if (rainProb > 70) {
        alert = 'Heavy rain expected. Avoid irrigation for 2 days.';
        alertHindi = 'भारी बारिश आने वाली है। 2 दिन सिंचाई न करें।';
    }

    // Drip savings
    const dripSavingsPercent = Math.round(40 + Math.random() * 15);
    const dripSavingsLiters = Math.round(waterLiters * dripSavingsPercent / 100);

    res.json({
        success: true,
        crop: { name: crop, nameHindi: cropData.nameHindi },
        stage: { name: stage, label: stageData.label, days: stageData.days },
        soil,
        waterRequired: {
            inches: Math.round(baseWater * 10) / 10,
            liters: waterLiters,
            perAcre: waterPerAcre
        },
        bestTime,
        bestTimeHindi,
        alert,
        alertHindi,
        dripRecommendation: {
            savingsPercent: dripSavingsPercent,
            savingsLiters: dripSavingsLiters,
            messageHindi: `ड्रिप सिंचाई से ${dripSavingsPercent}% पानी बचाया जा सकता है (${dripSavingsLiters.toLocaleString('hi-IN')} लीटर)।`
        },
        voiceText: `${cropData.nameHindi} की ${stageData.label} अवस्था में ${waterLiters.toLocaleString('hi-IN')} लीटर पानी की जरूरत है। ${bestTimeHindi} सिंचाई करें। ${alertHindi || ''}`
    });
});

module.exports = router;
