
// 1. Core Logic Function
function checkWebsite(url) {
    const lowUrl = url.toLowerCase().trim();
    let score = 0;

    // 1. Trusted domains (Whitelist)
    const trusted = ["google.com", "amazon.com", "paytm.com", "github.com", "facebook.com"];
    
    // Corrected: endsWith (Added 's')
    if (trusted.some(site => lowUrl.endsWith(site))) {
        return "Safe";
    }

    // 2. Protocol Check
    if (!lowUrl.startsWith("https://")) {
        score += 2;
    }

    // 3. Length Check
    if (lowUrl.length > 75) {
        score++;
    }

    // 4. Suspicious Keywords
    const suspiciousWords = /login|verify|secure|account|update|banking/i;
    if (suspiciousWords.test(lowUrl)) {
        score++;
    }

    // 5. Typosquatting (Manual check for fake names)
    if (
        lowUrl.includes("amaz0n") ||
        lowUrl.includes("arnazon") ||
        lowUrl.includes("go0gle") ||
        lowUrl.includes("goggle") ||
        lowUrl.includes("paytmm")
    ) {
        score += 2;
    }

    // 6. Special characters & Subdomains
    if (lowUrl.includes("@")) score += 2;
    if (lowUrl.includes("-") || lowUrl.includes("_")) score++;

    const dotCount = (lowUrl.match(/\./g) || []).length;
    if (dotCount > 3) {
        score++;
    }

    // --- FINAL SCORE LOGIC ---
    if (score >= 4) {
        return "Not Safe";
    } else if (score >= 2) {
        return "Suspicious";
    } else {
        return "Safe";
    }
}

// // 2. UI Handler Function
// function analyze() {
//     const urlInput = document.getElementById("urlInput");
//     const resultText = document.getElementById("result");

//     if (!urlInput || !urlInput.value) {
//         resultText.innerText = "Please enter a URL";
//         resultText.style.color = "black";
//         return;
//     }

//     const url = urlInput.value.trim();
//     const result = checkWebsite(url);

//     resultText.innerText = "Result: " + result;

//     // UI Color Logic
//     if (result === "Not Safe") {
//         resultText.style.color = "darkred";
//     } else if (result === "Suspicious") {
//         resultText.style.color = "orange";
//     } else {
//         resultText.style.color = "green";
//     }
// }







async function analyze() {
    const urlInput = document.getElementById("urlInput");
    const resultText = document.getElementById("result");

    if (!urlInput || !urlInput.value) {
        resultText.innerText = "Please enter a URL";
        resultText.style.color = "black";
        return;
    }

    const url = urlInput.value.trim();

    // 🔹 Rule-based result
    const ruleResult = checkWebsite(url);
    console.log("Rule Result:", ruleResult);

    // 🔹 ML result
    let mlResult = 0;

    try {
        const response = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ url: url }),
        });

        const data = await response.json();
        mlResult = data.ml_result;

        console.log("ML Result:", mlResult);

    } catch (error) {
        console.error("ML error:", error);
    }

    // 🔥 COMBINE LOGIC
    let finalResult = "";

    if (ruleResult.includes("Not Safe") && mlResult === 1) {
        finalResult = "Not Safe ❌";
    } else if (ruleResult.includes("Suspicious") || mlResult === 1) {
        finalResult = "Suspicious ⚠️";
    } else {
        finalResult = "Safe ✅";
    }

    console.log("Final Result:", finalResult);

    // UI output
    resultText.innerText = "Result: " + finalResult;

    if (finalResult.includes("Not Safe")) {
        resultText.style.color = "darkred";
    } else if (finalResult.includes("Suspicious")) {
        resultText.style.color = "orange";
    } else {
        resultText.style.color = "green";
    }
}