export function calculateADSSScore(responses) {
    let score = 0;

    responses.forEach(answer => {
        if (answer === "often") score += 3;
        else if (answer === "sometimes") score += 2;
        else if (answer === "rarely") score += 1;
    });

    let distressLevel = "Low";

    if (score >= 7) distressLevel = "High";
    else if (score >= 4) distressLevel = "Moderate";

    return { score, distressLevel };
}
