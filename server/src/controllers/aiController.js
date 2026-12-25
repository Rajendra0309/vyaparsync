const generateDescription = async (req, res) => {
    const { name, category } = req.body;
    if (!name) {
        return res.status(400).json({ message: "Product name is required" });
    }
    
    try {
        const response = await fetch (
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY,
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Write a short 2-line product description for a small Indian kirana shop. Product: ${name}. Category: ${category || "grocery"}. Simple English, no price, no false health claims.`,
                        }],
                    }],
                }),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini error:", errorText);
            return res.status(502).json({ message: "AI service failed, try again" });
        }

        const data = await response.json();
        const parts = data.candidates?.[0]?.content?.parts || [];
        const description = parts
            .map((part) => part.text || "")
            .join("")
            .trim();

        if (!description) {
            console.error("Gemini empty response:", JSON.stringify(data));
        }
        
        res.json({ description });
    } catch (err) {
        console.error("Gemini request failed:", err.message);
        res.status(502).json({ message: "AI service unreachable" });
    }
};

module.exports = { generateDescription };