(async () => {
    const BASE = 'http://localhost:8080';

    const loginRes = await fetch(`${BASE}/api/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'seedadmin', password: 'seed1234' })
    });
    const { token } = await loginRes.json();

    const res = await fetch(`${BASE}/api/books`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const books = await res.json();
    console.log(`Total books in store: ${books.length}`);
    books.forEach(b => console.log(`  [${b.id}] ${b.title} - ₹${b.price} (${b.stockQuantity} in stock)`));
})();
