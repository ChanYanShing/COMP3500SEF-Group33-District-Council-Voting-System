# District Council Geographical Constituency Voting System

This project is a bilingual web voting system for a Hong Kong District Council geographical constituency election. The pages run in the browser. Node.js runs the server. MongoDB holds the records.

---

## 1. Project info

* **Project name:** District Council Geographical Constituency Voting System
* **What it is for:** A registered voter signs in with a simulated iAM Smart check, authorises a short set of personal data, and is matched against the electoral register. A matched voter may cast one vote for one candidate in the constituency of the residential address, while the election is open. The election officer sets one opening time and one closing time for all 18 districts, and can close one constituency early. After a constituency is closed, the page shows candidate names and vote counts only. It does not show who voted, or which candidate a person chose.

The system covers the 18 District Council districts and their 44 geographical constituencies. Each constituency returns two members. The ballot lists three candidates, and the voter chooses one.

iAM Smart and the text message are simulated. The system is not connected to the real iAM Smart service or to the official electoral register. The receipt shows a reference number and a masked mobile number. No message is sent.

## 2. Group info

* **Group:** Group 33.

|Name|SID|
|-|-|
|Chan Yan Shing|13857033|
|Chan Lok Yin|13224057|
|Chan Wing Sum|1355881|
|Lo Yin Hei|14442789|
|Yeung Wing Chi|1438186|
|Ho Chun|1445028|
|Tang Tsz Ho|14609810|

## 3. Project file intro

* **package.json:** `npm start` runs the development server on port 8080. Node.js 22 or newer. The voting records use the `mongodb` driver. Page layout uses React and Tailwind CSS. The QR code is drawn with `qrcode`.
* **.env:** Included so `npm start` can connect to MongoDB. `MONGODB_URI` is the connection string. `MONGODB_DB` is the database name, `district_voting`. Do not upload this project to a public repository.
* **allow-phone.bat:** On Windows, opens inbound TCP port 8080 so a phone on the same network can open the QR-code page. Run it as administrator. Keep `npm start` running, then scan again.
* **src/routes/index.tsx:** Voter home.
* **src/routes/officer.tsx:** Election officer sign-in. **還原** is on this page only, and it asks for confirmation.
* **src/routes/phone.$code.tsx:** The page a phone opens after scanning the QR code. The tester picks a numbered account. This is not the real iAM Smart app.
* **src/components/election/ElectionApp.tsx:** Voter steps: home, QR code, authorisation, ballot, receipt, and the refusal or mismatch messages.
* **src/styles.css:** Layout, colour, and spacing.
* **src/lib/election/areas.ts:** The 18 districts, 44 constituencies, and one residential address for each constituency.
* **src/lib/election/model.ts:** Candidates, the 90 simulated iAM Smart profiles, the electoral register, and the officer account.
* **src/lib/election/login-api.ts:** Creates a sign-in code, waits for the phone to choose an account, and expires the code after 15 minutes.
* **src/lib/election/poll-api.ts:** Register check, ballot, election times, early close, officer sign-in, and reset.
* **src/lib/election/db.server.ts:** Opens MongoDB.
* **src/lib/election/checkpoint.ts:** The snapshot **還原** writes back.
* **src/lib/election/store.ts:** The signed-in voter and officer session kept in the browser.

### MongoDB collections

|Collection|What it stores|
|-|-|
|voters|Simulated iAM Smart profile: name, identity card number, mobile number, residential address, and constituency|
|registers|Electoral register: identity card number and the constituency of the principal address. No candidate choice|
|ballots|Constituency, candidate, and reference number. No identity card number|
|participation|That this identity card number has already voted in this poll. No candidate, and no time that can be lined up with a ballot|
|districts|Chinese and English name, opening time, and closing time|
|constituencies|Code, name, district, and two seats|
|candidates|Three candidates in each constituency|
|closed_constituencies|A constituency the officer closed before the shared closing time|
|officers|Election officer account and PIN|
|logins|A QR sign-in code and the account number chosen on the phone|
|officer_sessions|The token issued after the officer signs in|

### Checks before a ballot is accepted

|Check|Result when it fails|
|-|-|
|The voter authorises name, identity card number, mobile number, and residential address|Refusal stops the session. No ballot is opened, and the refused data are not kept|
|The identity card number is on the register for this poll|No ballot|
|The iAM Smart address and the register address are in the same constituency|No ballot|
|The shared opening time has started, and the closing time has not passed|The vote is rejected|
|The officer has not closed that constituency early|The vote is rejected|
|This identity card number has not already voted|A second vote is rejected. The existing count does not change|
|Exactly one of the three candidates is selected|The vote is rejected|

## 4. Operation guides

### Install and run

From the folder that contains `package.json`:

```bash
npm install
npm start
```

Open `http://localhost:8080`. The server listens on port 8080.

The same commands work on Windows, macOS, and Linux. Node.js 22 or newer is required.

Database:

1. `MONGODB_URI` in the environment, if it is set
2. otherwise `MONGODB_URI` in `.env`

The database name is `MONGODB_DB`, or `district_voting` when that variable is missing. The server does not start a local database of its own.

### Phone sign-in

The QR code must open on the phone, not on the computer that is already showing it.

1. Connect the phone and the computer to the same network. A phone hotspot is enough: the computer joins that hotspot.
2. On the computer, open the site with the computer's address on that network (Wi-Fi), for example `http://192.168.0.12:8080`. Do not start the voter sign-in from `http://localhost:8080`, or the QR code may point at an address the phone cannot open.
3. On Windows, if the phone cannot open the page, run `allow-phone.bat` once as administrator. macOS and Linux do not use that file. If a firewall blocks port 8080, allow it there instead.
4. Keep `npm start` running. Press **開始登入**, then scan the QR code with the phone's normal camera or browser. There is no address printed under the code.
5. On the phone, choose one test account. The phone then says to return to the voting page. The computer moves on by itself.

A sign-in code lasts 15 minutes. After that, scan again.

### Verify setup

* Open `/` while signed out. The voter home is shown. It says the system is for a person whose name is on the electoral register.
* Open `/officer`. The officer form asks for an account and a PIN. It does not show the demo values.
* Sign in as the officer and set an opening time in the past and a closing time in the future. Save. The districts show as open, and the counts stay hidden.
* Sign in as test account 1 and submit one candidate. The receipt shows a reference number. The notice is marked as simulated.
* Sign in as the same account again. The second vote is rejected.
* Sign in as account 90. No ballot is offered.

### Sign in

The voter home and the officer page are separate.

|Who|How to sign in|What they can do|
|-|-|-|
|Voter|**開始登入**, then choose a number on the phone|Authorise data, and cast one vote if the register and the election window both allow it|
|Election officer|Account `officer`, PIN `3500`|Set the opening and closing time for all 18 districts, close one constituency early, and see counts only after a close|

The voter page does not list the test accounts. The phone page does.

**還原**, at the bottom of the officer page, asks `確定還原至已儲存的版本？` and then restores the saved checkpoint. Votes are removed. Opening and closing times are cleared. The officer is signed out. Do not press it during a demonstration.

### Test accounts

There are 90 simulated iAM Smart accounts. Accounts 1 to 88 are eligible: two in each constituency, and the iAM Smart address matches the register. On the phone they are grouped by district.

Two accounts are under **其他測試**:

|No.|Name|What the check does|
|-|-|-|
|89|王曉雯 Wong Hiu Man|The iAM Smart address is in 灣仔. The register address is in 南區東南. The constituencies differ, so there is no ballot.|
|90|楊家輝 Yeung Ka Fai|The identity card number is not on the register, so there is no ballot.|

Account 1 is 謝芷晴 Tse Tsz Ching, in 中區, and can vote while that election is open.

### Voter pages

|Step|What happens|
|-|-|
|Home|**開始登入** creates a sign-in code and shows the QR code|
|Phone|Choose one account. The computer is told which number was chosen|
|Authorise|The page lists Chinese name, English name, Hong Kong identity card number, mobile number, and residential address. **拒絕** stops here|
|Check|The server compares the identity card number and the address constituency with `registers`|
|Ballot|Three candidates for that constituency only. Choose one and press **提交**|
|Receipt|A reference number, the constituency, and a simulated notice to the masked mobile number|

The officer never sees the voter list or an individual choice.

### Election officer

|Action|Where|What to press|
|-|-|-|
|Sign in|`/officer`|Account and PIN, then the sign-in button|
|Open the poll|各區選舉|Set both the opening and the closing time, then save. One pair of times is written to all 18 districts|
|Close one constituency early|That constituency, while the poll is open|Close. Counts for that constituency appear. The others stay hidden until their own close|
|Read the result|After the closing time, or after an early close|Candidate name and count. A candidate with at least one vote can be marked elected, up to two seats|
|Sign out|**登出**|Returns to the voter home|
|Reset|**還原**, then **確定**|Restores the checkpoint|

Suggested click-through:

1. Sign in as `officer` / `3500`.
2. Set the opening time to a few minutes ago and the closing time to one hour ahead. Save.
3. Sign out. On the voter home, press **開始登入** and choose account 1 on the phone.
4. Authorise the data. Choose one of the three 中區 candidates and submit. Keep the reference number.
5. Start sign-in again with account 1. The second vote is rejected, and the count does not change.
6. Sign in as the officer. Counts for 中區 stay hidden until the closing time, or until that constituency is closed early.
7. Press **還原** only when the test records should be cleared.

### What is stored apart from the choice

A ballot document has the constituency, the candidate, and the reference number. A participation document has the identity card number and the constituency. The two are not given a shared time. The published result is the candidate and the count.

