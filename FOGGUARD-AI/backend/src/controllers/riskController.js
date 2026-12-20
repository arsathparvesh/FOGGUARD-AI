
const { calculateFogRisk } = require("../services/riskEngine");

const getFogRisk = (req, res) => {
  try {
    const {
      visibility,
      humidity,
      temperature,
      windSpeed,
      dewPoint
    } = req.body;

    if (
      visibility === undefined ||
      humidity === undefined ||
      temperature === undefined ||
      windSpeed === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Visibility, humidity, temperature and windSpeed are required."
      });
    }

    const risk = calculateFogRisk({
      visibility: Number(visibility),
      humidity: Number(humidity),
      temperature: Number(temperature),
      windSpeed: Number(windSpeed),
      dewPoint: dewPoint === undefined ? undefined : Number(dewPoint)
    });

    return res.status(200).json({
      success: true,
      message: "Fog risk calculated successfully.",
      data: risk
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getFogRisk };
