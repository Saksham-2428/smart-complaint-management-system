const fetch = require("node-fetch");
const Complaint = require("../models/Complaint");

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

// Helper: call OpenRouter API using Nvidia Nemotron with reasoning enabled
const callAI = async (prompt) => {
  const model =
    process.env.OPENROUTER_MODEL || "nvidia/nemotron-3-super-120b-a12b:free";

  // Build message array for the first (and only) call
  const messages = [{ role: "user", content: prompt }];

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": "https://complaint-system.render.com",
      "X-Title": "AI Complaint Management System",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1000,
      messages,
      // Enable chain-of-thought reasoning (supported by Nemotron)
      reasoning: { enabled: true },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errText}`);
  }

  const data = await response.json();

  // Extract text content — reasoning models return content alongside reasoning_details
  const content = data.choices[0].message.content;
  if (!content) {
    throw new Error("Empty response from AI model");
  }
  return content.trim();
};

// @desc    Analyze complaint using AI
// @route   POST /api/ai/analyze
// @access  Public
const analyzeComplaint = async (req, res, next) => {
  try {
    const { title, description, category, location, complaintId } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "title, description, and category are required for analysis",
      });
    }

    const prompt = `You are an AI assistant for a government complaint management system in India. 
Analyze the following complaint and respond ONLY in this exact JSON format (no extra text, no markdown):

{
  "priority": "<Low|Medium|High|Critical>",
  "department": "<Responsible government department name>",
  "summary": "<One sentence summary of the complaint>",
  "autoResponse": "<A professional, empathetic response message to the complainant (2-3 sentences)>"
}

Complaint Details:
- Title: ${title}
- Category: ${category}
- Location: ${location || "Not specified"}
- Description: ${description}

Priority Guide:
- Critical: Life-threatening, major infrastructure failure, public safety risk
- High: Affects large number of people, urgent public services disruption
- Medium: Important civic issue affecting daily life
- Low: Minor inconvenience or individual issue

Respond ONLY with the JSON object.`;

    const aiRawResponse = await callAI(prompt);

    // Parse JSON from AI response
    let aiResult;
    try {
      // Strip any markdown code fences if present
      const cleaned = aiRawResponse
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      aiResult = JSON.parse(cleaned);
    } catch (parseErr) {
      // Fallback: extract fields manually if JSON parsing fails
      aiResult = {
        priority: "Medium",
        department: "General Administration Department",
        summary: title,
        autoResponse:
          "Thank you for submitting your complaint. Our team will review it and take appropriate action within 3-5 working days.",
      };
    }

    // If complaintId provided, update the complaint with AI results
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, {
        aiPriority: aiResult.priority,
        aiDepartment: aiResult.department,
        aiSummary: aiResult.summary,
        aiResponse: aiResult.autoResponse,
      });
    }

    res.json({
      success: true,
      analysis: {
        priority: aiResult.priority,
        department: aiResult.department,
        summary: aiResult.summary,
        autoResponse: aiResult.autoResponse,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Analyze and save AI result to existing complaint
// @route   POST /api/ai/analyze/:id
// @access  Private
const analyzeAndSave = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res
        .status(404)
        .json({ success: false, message: "Complaint not found" });
    }

    // Reuse analyzeComplaint logic by building req body
    req.body = {
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      location: complaint.location,
      complaintId: complaint._id,
    };

    return analyzeComplaint(req, res, next);
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeComplaint, analyzeAndSave };
