/**
 * Self Foundation (Section 8 Company) - Independent Transparent Dashboard Engine
 * Includes: Rule-Based Auto-Aid, Senior Citizen Daily Needs (Clothes/Shoes/Food),
 * 0% Interest Rs.1/Day Swavlamban Cycle, Compressed Purchase Bill Vault & 1-Click CA Export.
 */
import { LocalDB } from '../core-engine/local-db.js';

export const SelfFoundation = {
  autoApprovalLimitInr: 2500, // Small daily needs auto-approved via local volunteer/vendor verification

  defaultDonations: [
    { id: 'DON-101', donor: 'राजेश शर्मा (निरंतर दानदाता)', pan: 'ABCPS1234K', amount: 365, mode: 'UPI AutoPay (1/दिन)', date: '2026-12-10', eligible80G: true },
    { id: 'DON-102', donor: 'महान दानदाता (गुप्त सहयोग)', pan: 'ANONYMOUS', amount: 11000, mode: 'NEFT', date: '2026-12-12', eligible80G: false }
  ],

  defaultExpenses: [
    { id: 'EXP-201', category: 'वरिष्ठ नागरिक दैनिक जरूरत (कपड़े, जूते व फल)', vendor: 'गुप्ता वस्त्र एवं फुटवियर भंडार', amount: 1850, billNo: 'INV-884', beneficiary: 'रामलाल जी (74 वर्ष, सेक्टर-4)', status: 'Auto-Approved (Rule #1)', date: '2026-12-13' },
    { id: 'EXP-202', category: '0% ब्याज स्वावलंबन सहयोग (सिलाई मशीन)', vendor: 'भारत मशीनरी स्टोर', amount: 4500, billNo: 'INV-902', beneficiary: 'सुनीता देवी (1/दिन सहज वापसी सक्रिय)', status: 'Trustee Approved', date: '2026-12-14' }
  ],

  async initLedger() {
    const existing = await LocalDB.get('foundationLedger', 'master_state');
    if (existing) return existing;
    const initial = {
      id: 'master_state',
      donations: this.defaultDonations,
      expenses: this.defaultExpenses,
      swavlambanAccount: {
        beneficiaryName: 'सुनीता देवी (सिलाई केंद्र)',
        totalSupport: 4500,
        repaidSoFar: 145,
        dailyRate: 1,
        autoPayEnabled: true
      }
    };
    await LocalDB.put('foundationLedger', initial);
    return initial;
  },

  evaluateAidRule(amount, hasVolunteerProof) {
    if (Number(amount) <= this.autoApprovalLimitInr && hasVolunteerProof) {
      return { approved: true, label: '⚡ नियम-आधारित ऑटो-अप्रूव्ड (छोटी दैनिक जरूरत)' };
    }
    return { approved: false, label: '🛡️ बड़ी राशि — फाउंडेशन ट्रस्टी सहमति हेतु लंबित' };
  },

  exportCAForm10BDCsv(donations) {
    const headers = ['Receipt_ID,Donor_Name,PAN,Amount_INR,Payment_Mode,Date,80G_Eligible'];
    const rows = donations.map(
      (d) => `"${d.id}","${d.donor}","${d.pan}",${d.amount},"${d.mode}","${d.date}",${d.eligible80G ? 'YES' : 'NO'}`
    );
    return headers.concat(rows).join('\n');
  }
};