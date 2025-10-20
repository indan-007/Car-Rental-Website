// ESM-compatible test script. Uses global fetch (Node 18+) to create a temporary
// Firebase user via the Identity Toolkit REST API and then POSTs the returned
// idToken to the local backend endpoint /api/users/firebase-login.

(async () => {
  try {
    const apiKey = "AIzaSyAMuGfmm7NFKKRotlcwIr0hO304Lw6V80E";
    const rand = Math.random().toString(36).substring(2, 8);
    const email = `testuser+${rand}@example.com`;
    const password = "Test12345";

    console.log("Firebase signUp for", email);

    const signUpUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`;
    const firebaseResp = await fetch(signUpUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }).then((r) => r.json());

    console.log("Firebase response:", firebaseResp);

    if (!firebaseResp.idToken) {
      console.error("No idToken in firebase response, aborting");
      process.exit(1);
    }

    const idToken = firebaseResp.idToken;

    const backendResp = await fetch(
      "http://127.0.0.1:5000/api/users/firebase-login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );

    let backendBody;
    try {
      backendBody = await backendResp.json();
    } catch (e) {
      backendBody = await backendResp.text();
    }

    console.log("Backend status:", backendResp.status);
    console.log("Backend response:", backendBody);
  } catch (err) {
    console.error("Test error:", err);
    process.exit(1);
  }
})();
