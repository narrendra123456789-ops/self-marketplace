/**
 * Pure Discovery & Peer-to-Peer Connector Bridge (IT Act Sec 79 Safe-Harbor)
 * Connects buyers, sellers, service providers, and citizens directly without commercial middleman escrow.
 */
export const PureConnector = {
  legalNoticeHi:
    'यह प्लेटफ़ॉर्म केवल उपयोगकर्ताओं, विक्रेताओं और सेवा प्रदाताओं को आपस में मिलाने का डिजिटल माध्यम है। किसी भी प्रकार का लेन-देन, मूल्य या भुगतान दोनों पक्षों की आपसी सहमति पर आधारित है।',

  roles: [
    { id: 'citizen', label: 'नागरिक / खरीदार', icon: '👤' },
    { id: 'shopkeeper', label: 'दुकानदार / विक्रेता', icon: '🏪' },
    { id: 'service', label: 'सेवा प्रदाता (स्टूडियो/पार्लर/पूजा/ड्राईक्लीन/रेंटल)', icon: '🛠️' },
    { id: 'farmer_factory', label: 'किसान / फैक्ट्री / थोक सप्लायर', icon: '🏭' },
    { id: 'emergency', label: 'एम्बुलेंस / मेडिकल / आपातकालीन मदद', icon: '🚑' }
  ],

  calculateDistanceKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return +(R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))).toFixed(1);
  }
};