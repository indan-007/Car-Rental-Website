import React from "react";
import { auth } from "../firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useAppContext } from "../context/AppContext";

const Login = () => {
  const { setShowLogin, axios, setToken, fetchUser, navigate } = useAppContext();
  const [state, setState] = React.useState("login"); // login or register
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("user");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (state === "register") {
        // Register new user with Firebase
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: `${name} - ${role}`,
        });
      } else {
        // Login user with Firebase
        await signInWithEmailAndPassword(auth, email, password);
      }

      // Get Firebase idToken and exchange for server JWT
      const idToken = await auth.currentUser.getIdToken();
      const { data } = await axios.post("/api/users/firebase-login", {
        idToken,
        role, // Send role info to backend (optional but recommended)
      });

      if (data.success && data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.user?.role || role);
        setToken(data.token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

        const userData = await fetchUser();
        alert("✅ Logged in successfully!");
        setShowLogin(false);

        // Role-based redirection
        const finalRole = userData?.role || role;
        if (finalRole === "owner") navigate("/owner/dashboard");
        else if (finalRole === "driver") navigate("/driver/dashboard");
        else navigate("/");
      } else {
        throw new Error(data.message || "Auth exchange failed");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={() => setShowLogin(false)}
      className="fixed top-0 bottom-0 left-0 right-0 z-50 flex items-center text-sm text-gray-600 bg-black/50"
    >
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-gray-500 rounded-lg shadow-xl border border-gray-200 bg-white"
      >
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span>{" "}
          {state === "login" ? "Login" : "Sign Up"}
        </p>

        {state === "register" && (
          <>
            <div className="w-full">
              <p>Name</p>
              <input
                onChange={(e) => setName(e.target.value)}
                value={name}
                placeholder="Your name"
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                type="text"
                required
              />
            </div>

            <div className="w-full">
              <p>Role</p>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              >
                <option value="user">User</option>
                <option value="owner">Owner</option>
                <option value="driver">Driver</option>
              </select>
            </div>
          </>
        )}

        <div className="w-full">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="Email address"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            type="email"
            required
          />
        </div>

        <div className="w-full">
          <p>Password</p>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="Password"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            type="password"
            required
          />
        </div>

        {error && <p className="text-red-500 text-xs">{error}</p>}

        {state === "register" ? (
          <p>
            Already have an account?{" "}
            <span
              onClick={() => setState("login")}
              className="text-primary cursor-pointer"
            >
              Click here
            </span>
          </p>
        ) : (
          <p>
            Create an account?{" "}
            <span
              onClick={() => setState("register")}
              className="text-primary cursor-pointer"
            >
              Click here
            </span>
          </p>
        )}

        <button
          disabled={loading}
          className="bg-primary hover:bg-primary/80 transition-all text-white w-full py-2 rounded-md cursor-pointer disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : state === "register"
            ? "Create Account"
            : "Login"}
        </button>
      </form>
    </div>
  );
};

export default Login;
