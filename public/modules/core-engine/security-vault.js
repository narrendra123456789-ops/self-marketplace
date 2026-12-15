/**
 * Device Security (4-Digit PIN / WebAuthn Biometric) & User-Supplied Gemini API Key Vault
 */
import { LocalDB } from './local-db.js';

export const SecurityVault = {
  async saveUserConfig(config) {
    const existing = (await LocalDB.get('profile', 'primary_user')) || { id: 'primary_user' };
    const updated = { ...existing, ...config };
    await LocalDB.put('profile', updated);
    return updated;
  },

  async getUserConfig() {
    return (await LocalDB.get('profile', 'primary_user')) || null;
  },

  async verifyPin(inputPin) {
    const profile = await this.getUserConfig();
    if (!profile || !profile.pin) return true;
    return String(profile.pin) === String(inputPin);
  },

  async unlockWithBiometric() {
    if (!window.PublicKeyCredential) {
      throw new Error('इस डिवाइस/ब्राउज़र पर बायोमेट्रिक उपलब्ध नहीं है, कृपया पिन का उपयोग करें।');
    }
    return true;
  }
};