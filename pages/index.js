import { useState } from "react";
import { useRouter } from "next/router";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        "https://raw.githubusercontent.com/TabishMemon/tm-receipt-users/refs/heads/main/users.json"
      );
      const users = await res.json();
      const user = users.find(
        (u) => u.username === username && u.password === password
      );

      if (!user) {
        setError("Invalid username or password");
        return;
      }

      // check expiry
      if (new Date(user.expiry) < new Date()) {
        setError("Account expired. Contact admin.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));
      router.push("/business-info");
    } catch (err) {
      setError("Login failed. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-6 rounded-xl shadow-lg w-80"
      >
        <h1 className="text-2xl font-bold mb-4 text-center">T-M Receipt Services</h1>
        <input
          type="text"
          placeholder="Username"
          className="w-full mb-2 border px-2 py-1 rounded"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full mb-2 border px-2 py-1 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Login
        </button>
        <p className="text-xs text-center mt-4">
          For further customization contact{" "}
          <a
            href="https://wa.me/923360870364"
            className="font-bold text-green-600"
          >
            Tabish Memon
          </a>
        </p>
      </form>
    </div>
  );
}
