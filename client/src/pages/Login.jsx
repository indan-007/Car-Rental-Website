import React from "react";
import { auth } from "../firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useAppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Login = ({ setShowLogin: _propSetShowLogin }) => {
  const { setShowLogin } = useAppContext();
  const navigate = useNavigate();

  const [state, setState] = React.useState("login"); // login or register
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("user"); // user / owner / driver
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const { axios, setToken, fetchUser } = useAppContext();

    try {
      if (state === "register") {
        // Default credentials for each role
        let defaultName = "User";
        let defaultEmail = "user@gmail.com";
        let defaultPassword = "user@rios";

        if (role === "owner") {
          defaultName = "Owner";
          defaultEmail = "owner@gmail.com";
          defaultPassword = "owner@rios";
        } else if (role === "driver") {
          defaultName = "Driver";
          defaultEmail = "driver@gmail.com";
          defaultPassword = "driver@rios";
        }

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email || defaultEmail,
          password || defaultPassword
        );

        await updateProfile(userCredential.user, {
          displayName: name || defaultName,
        });

        localStorage.setItem("role", role);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      const idToken = await auth.currentUser.getIdToken();
      const { data } = await axios.post("/api/users/firebase-login", {
        idToken,
      });

      if (data.success && data.token) {
        localStorage.setItem("token", data.token);

        // Use backend role if returned, otherwise fallback
        const incomingRole = data.user?.role || localStorage.getItem("role") || role || "user";
        localStorage.setItem("role", incomingRole);

        setToken(data.token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

        // Fetch user details (updates AppContext role)
        const userData = await fetchUser();
        const finalRole = userData?.role || incomingRole;

        // Redirect based on final role
        if (finalRole === "owner") navigate("/owner/dashboard");
        else if (finalRole === "driver") navigate("/driver/dashboard");
        else navigate("/");

        alert(`✅ Logged in successfully as ${finalRole}!`);
        setShowLogin(false);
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
          <span className="text-primary">
            {state === "register" ? "Sign Up" : "User"}
          </span>{" "}
          {state === "login" ? "Login" : ""}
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
