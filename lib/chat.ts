import { z } from "zod";
import type { Language } from "@/types/domain";
import { generateJson } from "@/lib/openai";

const chatSchema = z.object({
  answer: z.string(),
  sources: z.array(z.string()),
  nextActions: z.array(z.string())
});

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

function getLocalFallbackAnswer(message: string, language: string): { answer: string; sources: string[]; nextActions: string[] } | null {
  const msg = message.toLowerCase();
  const isHi = language === "hi";
  const isTe = language === "te";
  
  // 1. Paddy leaf spot / Tricyclazole
  if (
    (msg.includes("paddy") || msg.includes("rice") || msg.includes("వరి") || msg.includes("धान")) && 
    (msg.includes("leaf spot") || msg.includes("macha") || msg.includes("धब्बा") || msg.includes("tricyclazole") || msg.includes("ఆకుమచ్చ"))
  ) {
    return {
      answer: isHi 
        ? "धान में भूरे पत्ती धब्बा रोग (Brown Leaf Spot) के लिए, ट्राइसाइक्लाजोल 75% डब्लूपी (Tricyclazole 75% WP) का 0.6 ग्राम प्रति लीटर पानी (120 ग्राम प्रति 200 लीटर पानी प्रति एकड़) की दर से छिड़काव करें। साफ मौसम में छिड़काव करें और सुरक्षा के लिए मास्क और दस्ताने पहनें।"
        : isTe
        ? "వరి పంటలో ఆకుమచ్చ తెగులు (Brown Leaf Spot) నివారణకు, లీటరు నీటికి 0.6 గ్రాముల ట్రైసైక్లాజోల్ 75% WP (Tricyclazole 75% WP) చొప్పున కలిపి పొలం అంతా సమానంగా పిచికారీ చేయాలి. పిచికారీ చేసేటప్పుడు తగిన జాగ్రత్తలు తీసుకోండి."
        : "For Brown Leaf Spot in Paddy/Rice, spray Tricyclazole 75% WP at 0.6 grams per liter of water (120 grams in 200 liters of water per acre). Ensure spraying is done in clear weather. Wear protective equipment like mask and gloves.",
      sources: ["Paddy Disease Management", "Tricyclazole Dosage Guide"],
      nextActions: ["Check weather forecast before spraying.", "Consult local extension officer if spot spreads."]
    };
  }
  
  // 2. Wheat yellow rust
  if (
    (msg.includes("wheat") || msg.includes("गेहूं") || msg.includes("గోధుమ")) && 
    (msg.includes("rust") || msg.includes("रस्ट") || msg.includes("తుప్పు") || msg.includes("पीला") || msg.includes("yellow"))
  ) {
    return {
      answer: isHi
        ? "गेहूं में पीले रस्ट (यलो रस्ट) रोग के लिए प्रोपिकोनाजोल 25% ईसी (Propiconazole 25% EC) का 1 मिलीलीटर प्रति लीटर पानी (200 मिलीलीटर प्रति 200 लीटर पानी प्रति एकड़) की दर से छिड़काव करें। यदि लक्षण बने रहते हैं तो 15 दिनों के बाद छिड़काव दोहराएं।"
        : isTe
        ? "గోధుమ పంటలో పసుపు తుప్పు తెగులు (Yellow Rust) నివారణకు, ప్రొపికోనజోల్ 25% EC (Propiconazole 25% EC) ని లీటరు నీటికి 1 మి.లీ చొప్పున కలిపి పిచికారీ చేయాలి. తెగులు ఉధృతి ఎక్కువగా ఉంటే 15 రోజుల తర్వాత మళ్లీ పిచికారీ చేయండి."
        : "For Yellow Rust in Wheat, spray Propiconazole 25% EC at 1 ml per liter of water (200 ml in 200 liters of water per acre). Repeat the application after 15 days if symptoms persist.",
      sources: ["Wheat Rust Prevention", "Propiconazole Application Guidelines"],
      nextActions: ["Inspect fields for early rust symptoms.", "Avoid excessive nitrogen fertilizers."]
    };
  }

  // 3. Paddy BPH (దోమ / insect)
  if (
    (msg.includes("paddy") || msg.includes("rice") || msg.includes("వరి") || msg.includes("धान")) && 
    (msg.includes("దోమ") || msg.includes("hopper") || msg.includes("bph") || msg.includes("कीट") || msg.includes("insect") || msg.includes("doma"))
  ) {
    return {
      answer: isHi
        ? "धान में भूरा प्लांट हॉपर (BPH) कीट के नियंत्रण के लिए, पाइमेट्रोज़िन 50% डब्ल्यूजी (Pymetrozine 50% WG) का 0.6 ग्राम प्रति लीटर पानी या डिनोटेफुरन 20% एसजी (Dinotefuran 20% SG) का 0.4 ग्राम प्रति लीटर पानी की दर से छिड़काव करें। पौधों के आधार भाग पर छिड़काव करें।"
        : isTe
        ? "వరి పంటలో సుడి దోమ లేదా తెల్ల దోమ (BPH) నివారణకు, లీటరు నీటికి 0.6 గ్రాముల పైమెట్రోజిన 50% WG (Pymetrozine 50% WG) లేదా 0.4 గ్రాముల డైనోటెఫురాన్ 20% SG (Dinotefuran 20% SG) చొప్పున కలిపి మొక్కల మొదళ్లలో పడేలా పిచికారీ చేయాలి."
        : "For Brown Plant Hopper (BPH) in Paddy/Rice, spray Pymetrozine 50% WG at 0.6 grams per liter of water, or Dinotefuran 20% SG at 0.4 grams per liter of water. Target the spray at the base of the plants.",
      sources: ["Paddy Pest Management", "BPH Control Methods"],
      nextActions: ["Drain excess water from the fields.", "Keep space between rows for aeration."]
    };
  }

  // 4. Fertilizers & Soil Nutrition (urea, npk, potash, fertilizer, manure, खाद, ఎరువులు)
  if (
    msg.includes("fertilizer") || msg.includes("urea") || msg.includes("npk") || 
    msg.includes("potash") || msg.includes("manure") || msg.includes("खाद") || 
    msg.includes("ఎరువులు") || msg.includes("యూరియా") || msg.includes("ఖాతాలు")
  ) {
    return {
      answer: isHi
        ? "संतुलित मृदा पोषण के लिए, मिट्टी परीक्षण के आधार पर एनपीके (NPK) डालें। सामान्यतः अनाज फसलों के लिए 4:2:1 का अनुपात अनुशंसित है। यूरिया को 2-3 बराबर भागों में बांटकर डालें: एक तिहाई बुवाई के समय, एक तिहाई कल्ले निकलने के समय और शेष एक तिहाई फूल आने के समय। जैविक खाद (गोबर की खाद) 5 टन प्रति एकड़ की दर से खेत की तैयारी के समय डालें।"
        : isTe
        ? "సమతుల్య పోషణ కోసం నేల పరీక్ష ఆధారంగా NPK ఎరువులు వేయాలి. ధాన్యపు పంటలకు సాధారణంగా 4:2:1 నిష్పత్తి సిఫార్సు చేయబడింది. యూరియాను 3 విడతలుగా వేయాలి: 1/3 వంతు నాట్లు/విత్తే సమయంలో, 1/3 వంతు పిలకలు తొడిగే దశలో, మిగిలిన 1/3 వంతు పొట్ట దశలో వేయాలి. నేల భౌతిక స్థితిని మెరుగుపరచడానికి ఎకరానికి 5 టన్నుల పశువుల ఎరువు వేయాలి."
        : "For balanced soil nutrition, apply NPK (Nitrogen, Phosphorus, Potassium) based on soil test recommendations. Generally, for cereals, a ratio of 4:2:1 (e.g. 120:60:40 kg/hectare) is recommended. Apply Urea in 2-3 split doses: 1/3rd as basal during transplanting/sowing, 1/3rd at tillering/active growth, and 1/3rd at panicle initiation/flowering. Incorporate organic manure (FYM) @ 5 tons/acre during land preparation to improve soil structure and water retention.",
      sources: ["Soil Nutrient Management", "Fertilizer Schedule Guidelines"],
      nextActions: ["Apply fertilizers only under adequate soil moisture conditions.", "Use biofertilizers like Azotobacter to reduce chemical costs."]
    };
  }

  // 5. Irrigation & Water (irrigation, water, drip, borewell, clay soil, सिंचाई, నీటి పారుదల, డ్రిప్)
  if (
    msg.includes("irrigation") || msg.includes("water") || msg.includes("drip") || 
    msg.includes("sprinkler") || msg.includes("borewell") || msg.includes("сиंचाई") || 
    msg.includes("नीति पारुदला") || msg.includes("డ్రిప్") || msg.includes("నీరు") || msg.includes("నీటి పారుదల")
  ) {
    return {
      answer: isHi
        ? "पानी की बचत और अधिक उपज के लिए ड्रिप सिंचाई (टपक सिंचाई) सबसे उपयुक्त है, विशेष रूप से मिर्च, कपास और सब्जियों के लिए। यह 40-50% पानी बचाता है। सिंचाई का समय मिट्टी के अनुसार तय करें: दोमट/काली मिट्टी में 7-10 दिनों में और रेतीली मिट्टी में हर 3-4 दिनों में हल्की सिंचाई करें। दोपहर के समय सिंचाई करने से बचें।"
        : isTe
        ? "నీటి పొదుపు మరియు నాణ్యమైన దిగుబడి కోసం డ్రిప్ (బిందు) సేద్యం చాలా మంచిది, ముఖ్యంగా మిరప, పత్తి, కూరగాయల పంటలకు ఇది 40-50% నీటిని ఆదా చేస్తుంది. నేల రకాన్ని బట్టి నీటి తడులు ఇవ్వాలి: నల్ల రేగడి నేలల్లో 7-10 రోజులకు ఒకసారి, ఇసుక నేలల్లో ప్రతి 3-4 రోజులకు ఒకసారి తేలికపాటి తడులు ఇవ్వాలి. మధ్యాహ్నం వేళల్లో నీరు పెట్టకూడదు."
        : "Drip irrigation is highly recommended for water conservation and yields, especially for row crops like Chilli, Cotton, and Vegetables. It saves up to 40-50% water and reduces weed growth. Schedule irrigation based on soil type: clayey soils retain water longer (irrigate every 7-10 days), whereas sandy soils require frequent light watering (every 3-4 days). Avoid watering during midday to prevent evaporation losses.",
      sources: ["Water Conservation in Agriculture", "Drip Irrigation Manual"],
      nextActions: ["Inspect drip nozzles regularly for clogging.", "Mulch fields with organic waste to preserve moisture."]
    };
  }

  // 6. Soil Health & Testing (soil testing, soil pH, acidity, मिट्टी की जांच, నేల పరీక్ష)
  if (
    msg.includes("soil") || msg.includes("ph") || msg.includes("testing") || 
    msg.includes("acidity") || msg.includes("मिट्टी") || msg.includes("నేల") || msg.includes("మట్టి")
  ) {
    return {
      answer: isHi
        ? "मिट्टी की जांच के लिए, खेत के 8-10 अलग-अलग स्थानों से 15 सेमी गहराई तक अंग्रेजी के 'V' आकार में मिट्टी का नमूना लें। मिट्टी की सेहत सुधारने के लिए गोबर की खाद या कम्पोस्ट डालें और मुख्य फसल से पहले ढैंचा या सनई जैसी हरी खाद उगाकर मिट्टी में मिलाएं। पोषक तत्वों के अवशोषण के लिए पीएच (pH) 6.0 से 7.5 के बीच रखें।"
        : isTe
        ? "నేల పరీక్ష కొరకు పొలంలో 8-10 చోట్ల 15 సెం.మీ లోతు వరకు 'V' ఆకారంలో మట్టిని సేకరించి బాగా కలపాలి. నేల నాణ్యత మరియు సేంద్రీయ కర్బనాన్ని పెంచడానికి పశువుల ఎరువు, వర్మీకంపోస్ట్ లేదా జీలుగు/జనుము వంటి పచ్చిరొట్ట పైర్లను సాగు చేసి పూత దశలో భూమిలో దున్నాలి. నేల ఉదజని సూచిక (pH) 6.0 నుండి 7.5 మధ్య ఉంటే పోషకాలు మొక్కకు బాగా అందుతాయి."
        : "To test your soil, collect samples in a 'V' shape up to 15 cm depth from 8-10 random spots in your field, mix them, and keep 500g for testing. To improve soil health and organic carbon, add well-decomposed Farmyard Manure (FYM), compost, or grow green manure crops like Dhaincha/Sunnhemp and plough them back into the soil before sowing. Maintain pH between 6.0 and 7.5 for optimal nutrient absorption.",
      sources: ["Soil Health Management Card", "Organic Carbon Improvement Guide"],
      nextActions: ["Conduct a soil test every 2-3 years.", "Apply Gypsum if soil pH is alkaline (above 8.5) or Lime if acidic (below 5.5)."]
    };
  }

  // 7. Weather & Crop Planning (sowing, rain, moisture, seed rate, बुवाई, విత్తడం)
  if (
    msg.includes("sowing") || msg.includes("seed") || msg.includes("moisture") || 
    msg.includes("rain") || msg.includes("weather") || msg.includes("बुवाई") || 
    msg.includes("विराम") || msg.includes("విత్తడం") || msg.includes("విత్తనాలు")
  ) {
    return {
      answer: isHi
        ? "बुवाई से पहले सुनिश्चित करें कि मिट्टी में पर्याप्त नमी (50-60%) हो। धान के लिए 20-25 किग्रा/एकड़ और गेहूं के लिए 40-45 किग्रा/एकड़ बीज दर का उपयोग करें। तेज हवा (15 किमी/घंटा से अधिक) या अगले 3-4 घंटों में बारिश की संभावना होने पर कीटनाशक छिड़काव या उर्वरक न डालें।"
        : isTe
        ? "విత్తే ముందు నేలలో తగినంత తేమ (50-60%) ఉండేలా చూసుకోవాలి. వరి విత్తన మోతాదు ఎకరానికి 20-25 కిలోలు, గోధుమకు 40-45 కిలోలు వాడాలి. గాలి వేగం గంటకు 15 కి.మీ కంటే ఎక్కువగా ఉన్నప్పుడు లేదా రాబోయే 3-4 గంటల్లో వర్షం పడే సూచనలు ఉన్నప్పుడు మందుల పిచికారీ మరియు ఎరువులు వేయడం ఆపాలి."
        : "Before sowing, verify that the soil has sufficient moisture (at least 50-60% field capacity). For seed rate, use recommended quantities (e.g., Rice: 20-25 kg/acre for transplanting, Wheat: 40-45 kg/acre). Avoid applying fertilizers or pesticide sprays during high wind speeds (above 15 km/h) or when rain is expected within 3-4 hours to prevent runoff and drift.",
      sources: ["Sowing Guidelines for Crops", "Weather-Based Farm Advisories"],
      nextActions: ["Always treat seeds with fungicides like Carbendazim before sowing.", "Monitor weather updates on the AgriVision Dashboard."]
    };
  }

  // 8. Government Schemes (pm-kisan, kcc, msp, schemes, योजनाएं, ప్రభుత్వ పథకాలు)
  if (
    msg.includes("scheme") || msg.includes("pm-kisan") || msg.includes("kcc") || 
    msg.includes("msp") || msg.includes("loan") || msg.includes("योजना") || 
    msg.includes("लोन") || msg.includes("పథకం") || msg.includes("రుణం")
  ) {
    return {
      answer: isHi
        ? "पीएम-किसान (PM-KISAN) योजना के तहत, पात्र किसान परिवारों को प्रति वर्ष ₹6,000 की वित्तीय सहायता तीन समान किस्तों में मिलती है। कम ब्याज दर (समय पर भुगतान करने पर 4% प्रभावी ब्याज) पर कृषि ऋण के लिए अपने नजदीकी बैंक में किसान क्रेडिट कार्ड (KCC) के लिए आवेदन करें। सरकार की न्यूनतम समर्थन मूल्य (MSP) दरों का लाभ उठाने के लिए अपनी फसल सरकारी मंडी में बेचें।"
        : isTe
        ? "PM-KISAN పథకం ద్వారా అర్హులైన రైతు కుటుంబాలకు సంవత్సరానికి ₹6,000 మూడు విడతల్లో జమ చేయబడుతుంది. తక్కువ వడ్డీకి (సకాలంలో చెల్లిస్తే 4% వడ్డీ) వ్యవసాయ రుణాల కోసం బ్యాంకులో కిసాన్ క్రెడిట్ కార్డ్ (KCC) కొరకు దరఖాస్తు చేసుకోండి. ప్రభుత్వం ప్రకటించిన కనీస మద్దతు ధర (MSP) పొందడానికి మీ పంటను స్థానిక APMC మార్కెట్లలో విక్రయించండి."
        : "Under the PM-KISAN scheme, eligible landholding farmer families receive an income support of ₹6,000 per year in three equal installments. Apply for the Kisan Credit Card (KCC) at your local bank to get low-interest agricultural loans (effective interest rate around 4% after timely repayment subvention). Sell your produce at local APMC mandis to avail the Government's Minimum Support Price (MSP) rates.",
      sources: ["PM-KISAN Portal", "KCC Loan Subvention Guidelines"],
      nextActions: ["Visit nearby CSC center for KCC e-KYC status.", "Verify current MSP updates on the AgriVision Markets page."]
    };
  }

  return null;
}

export async function answerFarmingQuestion(
  message: string,
  language: Language,
  location?: string,
  history?: ChatTurn[]
) {
  const languageName = language === "hi" ? "Hindi" : language === "te" ? "Telugu" : "English";

  // Build conversation history for context
  const historyContext =
    history && history.length > 0
      ? `\nPrevious conversation:\n${history
          .slice(-6) // last 3 exchanges
          .map((t) => `${t.role === "user" ? "Farmer" : "Assistant"}: ${t.content}`)
          .join("\n")}`
      : "";

  const fallback = {
    answer:
      language === "hi"
        ? `मैं इस समय आपके प्रश्न का उत्तर नहीं दे सका। कृपया अपनी फसल, जिला और मिट्टी का विवरण दें।`
        : language === "te"
          ? `ప్రస్తుతం మీ ప్రశ్నకు సమాధానం ఇవ్వలేకపోయాను. దయచేసి మీ పంట, జిల్లా వివరాలు ఇవ్వండి.`
          : `I could not answer right now. Please provide details about your crop, district, and soil type for better advice.`,
    sources: [],
    nextActions: ["Provide crop name and district for a more precise answer.", "Consult your local agriculture officer."]
  };

  try {
    return await generateJson({
      schema: chatSchema,
      schemaName: "chat_answer",
      fallback,
      system: `You are AgriVision AI, a highly knowledgeable, precise, and practical farming assistant for Indian farmers. 
Your goal is to provide highly optimized, correct, and efficient solutions to user queries.

You help with:
- Crop selection and planning (Kharif, Rabi, Zaid seasons)
- Pest and disease identification and treatment
- Weather-based farming decisions
- Irrigation and water management
- Soil health and fertilization
- Market timing and MSP guidance
- Post-harvest storage and quality
- Government schemes for farmers

CRITICAL RULES:
1. ALWAYS respond in ${languageName}. If the farmer asks in ${languageName}, reply fully and naturally in ${languageName}.
2. Give SPECIFIC, ACTIONABLE, and HIGHLY OPTIMIZED solutions. Vague or generic responses are completely unacceptable.
3. If the farmer mentions a specific crop, pest, disease, or location — customize your answer exactly to it.
4. Include exact chemical/organic product names, precise dosages, application methods, safety precautions (PPE, PHI), and clear step-by-step instructions.
5. Mention both organic and chemical options when discussing treatments.
6. Keep answers clear, structured, and practically useful for small-scale Indian farmers.
7. Reference Indian agricultural context (MSP, APMC mandis, KCC, PM-KISAN, KVKs) where relevant.`,
      prompt: [
        location ? `Farm location: ${location}` : "Farm location: Not specified (assume India)",
        historyContext,
        `\nFarmer's question: ${message}`,
        `\nAnswer this specific question in ${languageName}. Be highly specific, precise, and practical.`,
        `Provide a JSON with: answer (your full ${languageName} response), sources (array of topics/crops/keywords referenced), nextActions (2-3 follow-up suggestions for the farmer).`
      ]
        .filter(Boolean)
        .join("\n")
    });
  } catch (error) {
    const localMatch = getLocalFallbackAnswer(message, language);
    if (localMatch) {
      return localMatch;
    }
    return fallback;
  }
}
