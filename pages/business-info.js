import { useState, useEffect } from "react";
import { useRouter } from "next/router";

export default function BusinessInfo() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [businessContact, setBusinessContact] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessLogo, setBusinessLogo] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("businessInfo");
    if (saved) router.push("/receipt");
  }, []);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setBusinessLogo(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    const info = { businessName, businessContact, businessAddress, businessLogo };
    localStorage.setItem("businessInfo", JSON.stringify(info));
    router.push("/receipt");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold mb-4 text-center">Business Info</h1>
        <input
          type="text"
          placeholder="Business Name"
          className="w-full mb-2 border px-2 py-1 rounded"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Business Contact"
          className="w-full mb-2 border px-2 py-1 rounded"
          value={businessContact}
          onChange={(e) => setBusinessContact(e.target.value)}
        />
        <input
          type="text"
          placeholder="Business Address"
          className="w-full mb-2 border px-2 py-1 rounded"
          value={businessAddress}
          onChange={(e) => setBusinessAddress(e.target.value)}
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="mb-2"
        />
        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          Save & Continue
        </button>
      </div>
    </div>
  );
}
