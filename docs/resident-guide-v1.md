# SmartSociety Resident User Guide — v1

**Product:** SmartSociety — AI-powered Society Management System
**Current working flow:** Complaint Management

## Is guide ke baare mein

Yeh guide SmartSociety ke current complaint-management demo ke liye hai. Ismein sirf woh features explain kiye gaye hain jo current app aur existing verification report mein working mile.

Current demo mein real login/OTP nahi hai. Resident account dropdown se synthetic demo account select hota hai.

Available demo resident accounts:

- Asha Verma — Room A-101
- Kabir Khan — Room B-203

## Complaint submit karna

### Step 1: Resident account select karein

1. SmartSociety app open karein.
2. Role mein **Resident** select karein.
3. Account dropdown mein apna demo resident account select karein.
4. Form ke paas room number check kar lein.

Current local demo UI: `http://localhost:5173/`

### Step 2: Complaint form kholen

Resident screen par **Report a problem** section kholen.

### Step 3: Short title likhein

**Short title** field mein problem ka chhota naam likhein.

Example: `Bathroom pipe leakage`

Yeh field required hai aur maximum 120 characters accept karti hai.

### Step 4: Problem ki detail likhein

**What is the problem?** field mein problem ko clearly explain karein. Caretaker ko next action samajhne ke liye enough detail dein.

Yeh field required hai aur maximum 2,000 characters accept karti hai.

Current form mein category, priority, photo/file attachment ya worker selection nahi hai.

### Step 5: Submit karein

1. **Submit complaint** button click karein.
2. Successful submission ke baad confirmation message dikhega: complaint submit ho gayi hai aur caretaker ise dekh sakta hai.
3. Form fields clear ho jayenge.
4. Complaint **My complaints** list mein `Pending` status ke saath dikhegi.

Agar title ya description khaali hai, browser validation message dikhata hai aur complaint create nahi hoti.

## Complaint ka status check karna

### Step 1: My complaints dekhein

Resident screen ke **My complaints** section mein aapki submitted complaints dikhti hain. Har card par title, description, room number, reporter, date/time aur current status dikhta hai.

### Step 2: Status samjhein

Current app mein sirf ye status labels working hain:

- **Pending** — submission ke baad initial status.
- **In Progress** — caretaker ne complaint ko is status par update kiya hai.
- **Resolved** — caretaker ne complaint ko resolved mark kiya hai.

Caretaker status update karta hai. Resident status directly change nahi kar sakta.

### Step 3: Updated status dekhne ke liye refresh karein

Caretaker ke update ke baad browser page refresh/reload karein. Refresh ke baad **My complaints** mein latest status dikhega.

Current app automatic notification ya live status update nahi bhejti.

## Important current limitations

- Same complaint ko dobara submit karne par duplicate complaint create ho sakti hai. App abhi duplicate warning ya blocking nahi karti.
- Complaint ID screen par visible nahi hai.
- Photo/file attachment, category, priority, comments aur reopen option available nahi hain.
- Status update ke liye SMS, email, push ya WhatsApp notification available nahi hai.
- Real resident login, OTP aur password authentication available nahi hai; current access synthetic demo accounts se hota hai.
- Current demo database temporary ho sakta hai. Agar persistent MongoDB configured nahi hai, server stop hone par saved demo data lose ho sakta hai.

## Original sources

Guide ke current behavior ke liye ye files inspect ki gayi hain:

- [Resident form, complaint list aur demo account UI](../client/src/App.jsx#L53)
- [Complaint list, create aur status API](../server/src/app.js#L48)
- [Current MVP workflow aur verified behavior](../audience-brief.md#L19)
- [Browser acceptance results aur known duplicate issue](../ui-check.md#L16)

## Open questions

Ye points current sources mein working feature ke roop mein confirm nahi hain:

- Real resident login/OTP ka final method kya hoga?
- Duplicate complaint ko block karna hai, warning dikhani hai, ya intentional reopen allow karna hai?
- Complaint categories, priorities, attachments aur comments kab add honge?
- Caretaker ke status update par resident ko kaunsa notification channel milega?
- Complaint status history, resolution note aur reopening rules kya honge?
- Persistent production database aur resident data retention ka final setup kya hoga?

**Guide status:** Version 1. Current verified complaint-only demo ke liye.
