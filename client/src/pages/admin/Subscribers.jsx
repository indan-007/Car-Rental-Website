import React, { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import Title from "../../components/owner/Title";

export default function Subscribers() {
  const { axios } = useAppContext();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/subscribers");
      if (data.success) setSubs(data.subscribers);
      else toast.error(data.message || "Failed to load subscribers");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Server error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const remove = async (id) => {
    if (!confirm("Remove this subscriber?")) return;
    try {
      const { data } = await axios.delete(`/api/subscribers/${id}`);
      if (data.success) {
        toast.success(data.message || "Removed");
        setSubs((s) => s.filter((x) => x._id !== id));
      } else toast.error(data.message || "Failed to remove");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Server error");
    }
  };

  return (
    <div className="px-4 pt-10 md:px-10 w-full">
      <Title title="Subscribers" subTitle="Manage newsletter subscribers" />

      <div className="max-w-5xl w-full rounded-md overflow-hidden border border-borderColor mt-6 bg-white">
        <table className="w-full border-collapse text-left text-sm text-gray-600">
          <thead className="text-gray-500">
            <tr>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Subscribed</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="3" className="p-3 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : subs.length > 0 ? (
              subs.map((s) => (
                <tr key={s._id} className="border-t">
                  <td className="p-3">{s.email}</td>
                  <td className="p-3">
                    {new Date(s.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => remove(s._id)}
                      className="px-3 py-1 rounded-md bg-red-50 text-red-600 border border-red-100"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="p-3 text-center text-gray-500">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
