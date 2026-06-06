# Piggy Bank - How to Start & Test

---

## How to Start the App

**Prerequisites:** XAMPP must be running with MySQL started.

1. Open a terminal and navigate to the project folder
2. Run: `php -S localhost:8000 router.php`
3. Open your browser at: `http://localhost:8000`
4. To stop the server: press **Ctrl + C** in the terminal

---

## Functionalities to Test

### Account
- Register a new account (no real email needed)
- Log in with that account
- Log out

---

### Collections
- Create a collection (name, description, visibility: Private / Shared / Public)
- Edit a collection (change name, description, or visibility)
- Delete a collection (also deletes all coins inside it)

---

### Coins
- Add a coin manually inside a collection (name, country, ISO code, period, value, currency, condition, tags, notes, photos)
- Edit a coin
- Delete a coin
- Open coin detail page and click/hover the coin to flip it (obverse → reverse)

---

### Search & Filters (inside a collection)
- Search a coin by name, country, period, or tag using the search bar
- Filter by country using the dropdown
- Filter by historical period using the dropdown
- Filter by condition grade using the dropdown
- Remove a filter by clicking the X on the active filter chip
- Navigate between pages using pagination (if there are more than 12 coins)

---

### Import / Export
- Export a collection to CSV (button inside the collection page)
- Import coins from a CSV file — use **test_coins.csv** from the project root as a test file:
  1. Open a collection
  2. Click Import CSV
  3. Select `test_coins.csv`
  4. Map the columns to the coin fields
  5. Confirm import

---

### Marketplace
- Open a coin detail page and click **Add listing**
- Set the listing type (For Sale / For Trade / Wanted) and optionally a price
- Check that the listing appears on the Marketplace page
- Filter marketplace listings by type, country, or period
- Remove a listing from the coin detail page
- Click **Contact** on a listing (opens your email client)

> Note: For a listing to appear in the marketplace, the coin's collection must be set to **Public**.

---

### Statistics (per collection)
- Open a collection and click **Statistics**
- Check the stat cards: total coins, total value, countries, historical periods
- Check the charts: condition distribution, value by country, value by period
- Each chart appears independently: condition chart needs condition filled in, country/period charts need the respective field + an estimated value

---

### World Map
- Open the **Map** page from the navbar
- See bubbles for countries where you have coins (coins must have ISO country code filled in)
- Hover over a bubble to see country name, coin count, and total value
- Switch between **My Collection** and **Global (Public)** view
- If you have multiple collections, switch between them using the dropdown

---

### Global Stats (public, no login needed)
- Open **Global Stats** from the navbar (visible even when logged out)
- Check the stat cards: total collectors, total coins, countries, total value
- Check the top 10 countries table
