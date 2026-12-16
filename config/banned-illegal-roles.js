// अवैध, आपराधिक और गैर-कानूनी पेशों/रोल्स पर सख्त पाबंदी
const BANNED_KEYWORDS = [
  "चोर","चोरी","डकैत","बदमाश","गुंडा","सुपारी","हथियार","तस्कर","नशा","ड्रग्स","जुआ","सट्टा","जाली","ठग","फ़्रॉड",
  "thief","robber","gangster","hitman","weapon","smuggler","drugs","gambling","scammer","fraud","illegal"
];
function isRoleAllowed(roleText = "") {
  const clean = String(roleText).toLowerCase().trim();
  if (!clean) return { allowed: false, reason: "कृपया वैध पेशा या भूमिका लिखें।" };
  const hit = BANNED_KEYWORDS.find(w => clean.includes(w.toLowerCase()));
  if (hit) return { allowed: false, reason: `🚫 प्रतिबंधित रोल: "${hit}" जैसी गैर-कानूनी गतिविधियों की अनुमति नहीं है।` };
  return { allowed: true, reason: "OK" };
}
module.exports = { BANNED_KEYWORDS, isRoleAllowed };
