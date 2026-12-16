# SmartSociety Resident User Guide — v2

**Product:** SmartSociety — AI-powered Society Management System
**Current working flow:** Complaint Management

## Complaint submit karna

1. App mein apne Resident username aur password se **Sign in** karein. Room aapke account se aata hai.
2. **Report a problem** section mein **Short title** likhein.

   **Complaint title:** `Bathroom pipe leakage`

3. **What is the problem?** mein detail likhein.

   **Description:** `Mere bathroom mein pipe se paani leak ho raha hai. Please plumber bhejkar check karwayein.`

4. **Submit complaint** click karein.

   **Warning:** Ek hi problem ko dobara submit na karein. Abhi same complaint ki duplicate entry ban sakti hai.

5. Complaint submit hone ke baad woh **My complaints** mein `Pending` status ke saath dikhegi. Dono fields bharna zaroori hai.

## Status check karna

1. **My complaints** section mein apni complaint dekhein.
2. Caretaker status ko `Pending`, `In Progress` ya `Resolved` kar sakta hai.
3. Naya status dekhne ke liye **My complaints** ke paas **Refresh** click karein.

Resident status khud change nahi kar sakta. Current app automatic notification nahi bhejti.

## Developer Notes

### Source references

- [Resident form aur complaint list](../client/src/App.jsx)
- [Complaint APIs aur validation](../server/src/app.js)
- [Verified complaint workflow](../audience-brief.md#L19)
- [Browser verification aur duplicate issue](../ui-check.md#L16)

### Decision

Guide ko sirf verified text-complaint flow tak rakha gaya hai: resident submit karta hai, complaint `Pending` hoti hai, caretaker status update karta hai, aur resident refresh karke status dekhta hai.

### Current state

Submission, empty-field validation, caretaker visibility, status updates aur reload ke baad status persistence verified hain. Duplicate prevention verified nahi hai; same complaint dobara submit karne par duplicate record ban sakta hai.

### Open questions

- Duplicate complaint ko block karna hai ya warning dikhani hai?
- Resident onboarding aur password recovery kaise handle karenge?
- Categories, attachments aur notifications kab add honge?
- Status history aur reopening rules kya honge?

### Next action

Further user feedback ka wait karna hai. Naya guide version ya application change tabhi kiya jayega jab explicitly request mile.

**Change note:** V1 ko short kiya, technical wording hatai, title ke saath description example add kiya, duplicate warning ko submit step ke paas rakha, aur open questions ko Developer Notes mein alag kiya.
