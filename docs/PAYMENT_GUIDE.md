# Manual payment guide (bKash and Nagad)

## Participant flow

1. The participant enrolls and receives an enrollment ID.
2. They pay the exact fee to the bKash or Nagad number on the confirmation page.
3. They open `/payment/status`, enter the enrollment ID and the email used to enroll, and submit the method, transaction ID, and the mobile number they paid from.
4. The claim is stored as **Awaiting verification**. Nothing is marked paid automatically.

## Administrator procedure

1. Payments → Review the claim (or open the enrollment).
2. Open the bKash or Nagad statement or transaction history in the provider's own app or website.
3. Find the transaction ID. Check the amount, the date, and the sending number.
4. Tick "I checked this transaction ID against the bKash/Nagad statement and the amount is correct."
5. Write a short note (for example "Matched statement line, 7,990 on 22 Nov").
6. Click **Verify and mark paid**.

If something does not match, use **Request clarification** (the participant is not notified automatically in this version, so contact them directly) or **Reject** with a reason. A rejected claim lets the participant submit a corrected one.

## Rules

- A screenshot alone is never enough.
- Never verify without the statement tick and a note. The system enforces both.
- Each transaction ID can be used once. A duplicate claim is refused.
- Visa and Mastercard are not available. No card gateway is connected, and none will be activated without the founder's explicit approval and an eligible provider.
- External bKash or Nagad charges may apply under the provider's terms. The site says so; the platform does not promise free transactions.

## Refunds

Refunds follow the public Refund Policy page. Record each request in the Refund Requests sheet, and mark a refund only after it has actually been sent.
