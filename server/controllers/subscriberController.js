import Subscriber from "../models/Subscriber.js";

export const subscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Invalid email" });
    }

    const exists = await Subscriber.findOne({
      email: email.toLowerCase().trim(),
    });
    if (exists) {
      return res.json({ success: true, message: "Already subscribed" });
    }

    await Subscriber.create({ email: email.toLowerCase().trim() });
    return res.json({ success: true, message: "Subscribed successfully" });
  } catch (error) {
    console.error("subscribe error", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const unsubscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Invalid email" });
    }

    const deleted = await Subscriber.findOneAndDelete({
      email: email.toLowerCase().trim(),
    });
    if (!deleted) {
      return res.json({ success: false, message: "Email not found" });
    }
    return res.json({ success: true, message: "Unsubscribed successfully" });
  } catch (error) {
    console.error("unsubscribe error", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const listSubscribers = async (req, res) => {
  try {
    const subs = await Subscriber.find().sort({ createdAt: -1 });
    res.json({ success: true, subscribers: subs });
  } catch (error) {
    console.error("list subscribers error", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Subscriber.findByIdAndDelete(id);
    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Subscriber not found" });
    return res.json({ success: true, message: "Subscriber removed" });
  } catch (error) {
    console.error("delete subscriber error", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
