from typing import Optional


DISEASE_PROFILES = {
    "cotton": {
        "disease_name": "Cotton leaf curl virus",
        "disease_category": "Viral disease",
        "severity": "Moderate",
        "confidence_pct": 94,
        "status_summary": "Moderate attention needed — Early treatment can limit spread to nearby plants.",
        "symptoms": "Upward curling, yellowing veins, and reduced leaf size.",
        "treatment": "Remove severely affected plants. Apply imidacloprid to control whitefly vectors.",
        "prevention": "Use resistant varieties and maintain a 2-week field monitoring schedule.",
    },
    "rice": {
        "disease_name": "Rice sheath blight",
        "disease_category": "Fungal disease (Rhizoctonia solani)",
        "severity": "Moderate",
        "confidence_pct": 92,
        "status_summary": "Moderate attention needed — Treat before panicle emergence to protect yield.",
        "symptoms": "Oval greenish-grey lesions near the waterline on leaf sheaths, expanding upward with dark brown borders.",
        "treatment": "Drain standing water temporarily and apply hexaconazole or azoxystrobin foliar spray as advised.",
        "prevention": "Avoid excessive nitrogen top-dressing, maintain wider row spacing, and clear bund weeds.",
    },
    "maize": {
        "disease_name": "Northern corn leaf blight",
        "disease_category": "Fungal disease",
        "severity": "Low to Moderate",
        "confidence_pct": 91,
        "status_summary": "Early stage detected — Preventive spray will preserve photosynthetic leaf area.",
        "symptoms": "Long, elliptical grey-green lesions developing along lower leaves during humid mornings.",
        "treatment": "Apply mancozeb or propiconazole spray along upper canopy rows if spread exceeds 10%.",
        "prevention": "Rotate crops with pulses next season and incorporate infected crop residue after harvest.",
    },
    "wheat": {
        "disease_name": "Wheat yellow (stripe) rust",
        "disease_category": "Fungal disease",
        "severity": "Moderate",
        "confidence_pct": 95,
        "status_summary": "Action advised — Cool morning dew increases spore dispersal risk.",
        "symptoms": "Yellow-orange powdery pustules arranged in narrow stripes between leaf veins.",
        "treatment": "Spray tebuconazole 250 EC at recommended dosage across affected strips.",
        "prevention": "Select rust-tolerant cultivars and inspect field borders weekly during winter.",
    },
    "vegetables": {
        "disease_name": "Early blight (Alternaria solani)",
        "disease_category": "Fungal disease",
        "severity": "Moderate",
        "confidence_pct": 93,
        "status_summary": "Moderate attention needed — Prune lower affected foliage to slow spread.",
        "symptoms": "Dark brown concentric target-like spots on older leaves accompanied by yellow halos.",
        "treatment": "Remove infected lower leaves and apply copper oxychloride or chlorothalonil spray.",
        "prevention": "Switch to drip irrigation to keep foliage dry and mulch soil beneath plants.",
    },
}


def analyze_crop_disease(crop_type: str, filename: str = "") -> dict:
    key = crop_type.strip().lower()
    lower_file = filename.lower()
    if "healthy" in lower_file:
        return {
            "disease_name": f"Healthy {crop_type} leaf tissue",
            "disease_category": "No pathogen detected",
            "severity": "Healthy",
            "confidence_pct": 98,
            "status_summary": "Optimal plant vigor — Continue regular irrigation and nutrient schedule.",
            "symptoms": "Uniform chlorophyll distribution with intact leaf margins and no necrotic lesions.",
            "treatment": "No chemical intervention required at this time.",
            "prevention": "Maintain balanced NPK schedule and routine bi-weekly visual checks.",
        }
    return DISEASE_PROFILES.get(key, DISEASE_PROFILES["cotton"])


def score_soil_sample(
    ph: float,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    moisture: float,
) -> tuple[int, str, str]:
    score = 100
    notes = []

    if ph < 6.0 or ph > 7.5:
        score -= 12
        notes.append("Soil pH is outside the 6.0–7.5 range; adjust with agricultural lime or organic compost.")
    if nitrogen < 45:
        score -= 12
        notes.append("Nitrogen is low; apply split urea or green manure before active tillering.")
    if phosphorus < 35:
        score -= 10
        notes.append("Phosphorus is below optimal; incorporate DAP or rock phosphate at root zone.")
    if potassium < 45:
        score -= 10
        notes.append("Potassium is slightly below the ideal range. Add 18–22 kg/ha before the next irrigation.")
    if moisture < 30:
        score -= 8
        notes.append("Moisture is trending dry; schedule evening irrigation to minimize evaporation loss.")

    score = max(35, min(98, score))
    if score >= 85:
        condition = "Excellent condition"
    elif score >= 70:
        condition = "Good condition"
    else:
        condition = "Needs attention"

    insight = notes[0] if notes else "All core nutrients and pH are balanced for vigorous crop growth."
    return score, condition, insight


def generate_mitra_reply(
    prompt: str,
    user_name: str,
    crops: list,
    weather: Optional[object],
    soil: Optional[object],
    markets: list,
) -> str:
    q = prompt.lower()
    first_name = user_name.split()[0] if user_name else "Farmer"
    attention_crops = [c.name for c in crops if c.health_status != "Healthy"]
    healthy_crops = [c.name for c in crops if c.health_status == "Healthy"]

    if "irrigat" in q or "water" in q:
        temp = weather.temp_c if weather else 28
        humidity = weather.humidity_pct if weather else 64
        wind = weather.wind_kmh if weather else 12
        return (
            f"Based on your North Field conditions ({temp}°C, {humidity}% humidity, {wind} km/h wind), "
            "I recommend irrigating between 5:30 and 7:00 PM today. This can reduce evaporation loss by about 18%."
        )

    if "attention" in q or "today" in q or "status" in q or "disease" in q or "cotton" in q:
        attn = ", ".join(attention_crops) if attention_crops else "Cotton"
        k_val = int(soil.potassium_mg_kg) if soil else 31
        return (
            f"{first_name}, two items need attention today: (1) {attn} is flagged for a follow-up leaf scan at 6:15 PM, "
            f"and (2) North Field potassium is {k_val} mg/kg (slightly low) — add 18–22 kg/ha muriate of potash before tomorrow's rain."
        )

    if "market" in q or "price" in q or "sell" in q:
        if markets:
            top = max(markets, key=lambda m: m.change_pct)
            return (
                f"Top mover right now is {top.crop_name} at {top.market_name}: "
                f"{top.currency_symbol}{int(top.price_per_quintal):,}/q ({top.change_pct:+.1f}%). "
                "Holding Basmati Rice for 5–7 days looks favorable given steady APMC demand."
            )
        return "Basmati Rice is trading at ₹3,240/q (+4.2%) at Warangal APMC, while Cotton is at ₹7,180/q (+1.8%)."

    if "soil" in q or "fertiliz" in q or "npk" in q or "ph" in q:
        if soil:
            return (
                f"Your latest {soil.field_name} soil test ({soil.tested_date}) scored {soil.overall_score}/100 "
                f"(pH {soil.ph_level}, N {int(soil.nitrogen_mg_kg)}, P {int(soil.phosphorus_mg_kg)}, K {int(soil.potassium_mg_kg)} mg/kg). "
                f"{soil.insight}"
            )
        return "Soil pH is optimal at 6.8, and potassium needs a small 18–22 kg/ha boost before your next irrigation."

    if "rain" in q or "weather" in q or "forecast" in q:
        if weather:
            return (
                f"Current forecast for {weather.location}: {weather.temp_c}°C ({weather.condition}), "
                f"{weather.rain_chance_pct}% rain probability. {weather.advisory_body}"
            )
        return "Clear skies today (28°C) with 20% rain chance tomorrow evening — complete foliar sprays today before rain arrives."

    crop_summary = ", ".join(healthy_crops[:3]) if healthy_crops else "your active crops"
    return (
        f"Hello {first_name}, {crop_summary} are progressing well. "
        "Your optimal irrigation window today is 5:30–7:00 PM, and Basmati Rice prices at Warangal APMC rose +4.2% to ₹3,240/q. "
        "Ask me about irrigation, soil NPK, disease scans, or market timing anytime."
    )
