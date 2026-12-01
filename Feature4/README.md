# CineBook — Movie Booking with Simulated Payment Checkout

CineBook is a frontend-only college project built with HTML, CSS and vanilla JavaScript. It includes a 10-movie catalogue, movie/cinema/show selection, interactive seat map, form validation, price calculation, a simulated payment checkout, QR ticket generation and browser storage.

## Payment flow

The payment screen is an in-project simulation. Users choose UPI, Card or Net Banking and click Pay. The interface displays a short processing state, then creates a local payment reference and completes the booking in the browser. No payment provider is contacted, no bank/card/UPI credentials are requested, and no real money is charged.

This is suitable for demonstrating the booking/payment user experience in a college presentation. It is not a real payment gateway and must not be represented as processing actual payments.

## Project structure

```text
booking.html
 ticket.html
css/
  booking.css
  ticket.css
js/
  booking.js
  ticket.js
README.md
```

## Run the project

1. Extract the ZIP.
2. Open the extracted folder in VS Code.
3. Open `booking.html` with Live Server, or open it directly in a modern browser.
4. Select a movie, cinema, future date, showtime and available seats.
5. Enter valid name, email and mobile details.
6. Click **Continue to payment**, choose a payment method, then click **Pay**.
7. After the simulated payment completes, the ticket page opens with the selected seats, payment method, local payment reference and QR summary.

No Node.js server, npm install, Razorpay account, API keys or `.env` file are required.

## Storage and limitations

Bookings and sold-seat states are stored in the browser's `localStorage`. They persist in that browser profile but do not synchronize between different devices or users. Clearing site data removes them. This project does not support real payment processing, real authentication, server-side seat locking, or cinema verification.

## Git

Add the source files to your assigned branch. Do not include `node_modules`, `.env`, API keys, or private credentials.
