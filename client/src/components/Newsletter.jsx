import React, { useState } from "react";
import { motion } from "motion/react";
import { useAppContext } from "../context/AppContext";
import { toast } from "react-hot-toast";

export default function Newsletter() {
  const { axios } = useAppContext();
  const [email, setEmail] = useState("");
  const [mode, setMode] = useState("subscribe");
  const [loading, setLoading] = useState(false);
  const [confirmUnsubscribe, setConfirmUnsubscribe] = useState(false);

  const validateEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !validateEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // If the user is trying to unsubscribe, require a confirmation step.
    if (mode === "unsubscribe" && !confirmUnsubscribe) {
      setConfirmUnsubscribe(true);
      // reset confirmation after 8 seconds if user doesn't confirm
      setTimeout(() => setConfirmUnsubscribe(false), 8000);
      return;
    }

    setLoading(true);
    try {
      if (mode === "subscribe") {
        const { data } = await axios.post("/api/subscribers/subscribe", {
          email,
        });
        if (data?.success) toast.success(data.message || "Subscribed");
        else toast.error(data?.message || "Failed to subscribe");
      } else {
        const { data } = await axios.post("/api/subscribers/unsubscribe", {
          email,
        });
        if (data?.success) toast.success(data.message || "Unsubscribed");
        else toast.error(data?.message || "Failed to unsubscribe");
      }
      setEmail("");
      setConfirmUnsubscribe(false);
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err.message || "Server error";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif; }
      `}</style>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        className="max-w-5xl py-16 md:pl-20 md:w-full mx-2 md:mx-auto p-4 flex flex-col md:flex-row items-center justify-between text-left bg-gradient-to-b from-[#0558FE] to-[#A9CFFF] rounded-2xl md:p-10 text-white"
      >
        <div>
          <motion.p variants={itemVariants} className="text-slate-200">
            Trusted by 12k+ developers
          </motion.p>

          <motion.h2
            variants={itemVariants}
            className="text-3xl md:text-4xl mt-2 font-semibold max-w-md"
          >
            Join our newsletter & stay updated
          </motion.h2>
        </div>

        <motion.form
          variants={itemVariants}
          onSubmit={handleSubmit}
          className="flex items-center gap-3 max-md:mt-6"
        >
          <div className="flex items-center bg-white/10 rounded-full px-3 py-1.5 md:px-4 md:py-2 w-[520px] md:w-[700px]">
            <motion.svg
              className="mr-3 text-white/80"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <path
                d="M16.5 5.25L9.75675 9.54525C9.52792 9.67816 9.268 9.74817 9.00337 9.74817C8.73875 9.74817 8.47883 9.67816 8.25 9.54525L1.5 5.25"
                stroke="#CAD5E2"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15 3H3C2.17157 3 1.5 3.67157 1.5 4.5V13.5C1.5 14.3284 2.17157 15 3 15H15C15.8284 15 16.5 14.3284 16.5 13.5V4.5C16.5 3.67157 15.8284 3 15 3Z"
                stroke="#CAD5E2"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>

            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email..."
              className="flex-1 bg-transparent outline-none text-white placeholder:text-white/80"
            />

            <div className="flex items-center gap-3 ml-3">
              <motion.button
                disabled={loading}
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-6 py-2 rounded-full border-2 border-white/60 bg-[#0558FE] flex items-center gap-2 hover:opacity-95 transition"
              >
                {loading ? (
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 008-8v4l3-3-3-3v4a12 12 0 00-12 12h4z"
                    ></path>
                  </svg>
                ) : mode === "subscribe" ? (
                  "Subscribe"
                ) : (
                  "Unsubscribe"
                )}
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "subscribe" ? "unsubscribe" : "subscribe");
                  setConfirmUnsubscribe(false);
                }}
                className="text-sm underline text-white/90"
              >
                {mode === "subscribe" ? "Unsubscribe?" : "Subscribe?"}
              </button>
            </div>
          </div>

          {mode === "unsubscribe" && confirmUnsubscribe && (
            <div className="ml-4 bg-white/10 rounded-md px-4 py-2 flex items-center gap-3">
              <span className="text-sm text-white/90">
                Are you sure you want to unsubscribe?
              </span>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-3 py-1 rounded-md bg-white/20 text-white text-sm border border-white/30"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmUnsubscribe(false)}
                className="px-3 py-1 rounded-md bg-transparent text-white/80 text-sm underline"
              >
                Cancel
              </button>
            </div>
          )}
        </motion.form>
      </motion.div>
    </>
  );
}
