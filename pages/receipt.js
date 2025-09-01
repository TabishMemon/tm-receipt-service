import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { toJpeg } from "html-to-image";

export default function Receipt() {
  const router = useRouter();
  const [businessInfo, setBusinessInfo] = useState(null);

  const [customerName, setCustomerName] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [items, setItems] = useState([{ qty: "", name: "", price: "", total: "" }]);
  const [exchangeItems, setExchangeItems] = useState([]);
  const [deliveryCharges, setDeliveryCharges] = useState("");
  const [gst, setGst] = useState("");
  const [cash, setCash] = useState("");

  useEffect(() => {
    const info = localStorage.getItem("businessInfo");
    if (!info) router.push("/business-info");
    else setBusinessInfo(JSON.parse(info));
  }, []);

  const addItem = () =>
    setItems([...items, { qty: "", name: "", price: "", total: "" }]);
  const addExchangeItem = () =>
    setExchangeItems([...exchangeItems, { qty: "", name: "", price: "", total: "" }]);

  const updateItem = (index, field, value, type = "normal") => {
    if (type === "normal") {
      const newItems = [...items];
      newItems[index][field] = value;
      const qty = parseFloat(newItems[index].qty) || 0;
      const price = parseFloat(newItems[index].price) || 0;
      newItems[index].total = qty * price;
      setItems(newItems);
    } else {
      const newItems = [...exchangeItems];
      newItems[index][field] = value;
      const qty = parseFloat(newItems[index].qty) || 0;
      const price = parseFloat(newItems[index].price) || 0;
      newItems[index].total = qty * price;
      setExchangeItems(newItems);
    }
  };

  const baseTotal =
    items.reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0) -
    exchangeItems.reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0);

  const finalTotal =
    baseTotal + (parseFloat(deliveryCharges) || 0) + (parseFloat(gst) || 0);

  const handleSend = async () => {
    const receiptElement = document.getElementById("receipt-preview");
    try {
      const dataUrl = await toJpeg(receiptElement, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `receipt-${Date.now()}.jpeg`;
      link.href = dataUrl;
      link.click();

      if (customerNumber.trim() !== "") {
        const num = customerNumber.replace(/^0/, "92");
        window.open(`https://wa.me/${num}?text=Your%20receipt%20is%20ready`, "_blank");
      }
    } catch (error) {
      console.error("Save & Send Error:", error);
      alert("❌ Failed to generate receipt.");
    }
  };

  if (!businessInfo) return null;

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">Create Receipt</h1>
        <button
          onClick={() => {
            localStorage.clear();
            router.push("/login");
          }}
          className="bg-red-600 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      {/* form */}
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-3xl mx-auto">
        {/* inputs */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <input
            type="text"
            placeholder="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Customer Number"
            value={customerNumber}
            onChange={(e) => setCustomerNumber(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        {/* products */}
        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-4 gap-2 mb-2">
            <input
              type="number"
              placeholder="Qty"
              value={item.qty}
              onChange={(e) => updateItem(index, "qty", e.target.value)}
              className="border px-2 py-1 rounded"
            />
            <input
              type="text"
              placeholder="Product"
              value={item.name}
              onChange={(e) => updateItem(index, "name", e.target.value)}
              className="border px-2 py-1 rounded"
            />
            <input
              type="number"
              placeholder="Price"
              value={item.price}
              onChange={(e) => updateItem(index, "price", e.target.value)}
              className="border px-2 py-1 rounded"
            />
            <input
              type="text"
              placeholder="Total"
              value={item.total}
              readOnly
              className="border px-2 py-1 rounded bg-gray-100"
            />
          </div>
        ))}
        <button onClick={addItem} className="bg-blue-500 text-white px-3 py-1 rounded mb-2">
          + Add Item
        </button>

        {/* exchange */}
        {exchangeItems.map((item, index) => (
          <div key={index} className="grid grid-cols-4 gap-2 mb-2 bg-green-100">
            <input
              type="number"
              placeholder="Qty"
              value={item.qty}
              onChange={(e) => updateItem(index, "qty", e.target.value, "exchange")}
              className="border px-2 py-1 rounded"
            />
            <input
              type="text"
              placeholder="Exchange Product"
              value={item.name}
              onChange={(e) => updateItem(index, "name", e.target.value, "exchange")}
              className="border px-2 py-1 rounded"
            />
            <input
              type="number"
              placeholder="Price"
              value={item.price}
              onChange={(e) => updateItem(index, "price", e.target.value, "exchange")}
              className="border px-2 py-1 rounded"
            />
            <input
              type="text"
              placeholder="Total"
              value={item.total}
              readOnly
              className="border px-2 py-1 rounded bg-gray-100"
            />
          </div>
        ))}
        <button
          onClick={addExchangeItem}
          className="bg-purple-600 text-white px-3 py-1 rounded mb-2"
        >
          + Add Exchange
        </button>

        {/* charges */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <input
            type="number"
            placeholder="Delivery Charges"
            value={deliveryCharges}
            onChange={(e) => setDeliveryCharges(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="number"
            placeholder="GST / Tax"
            value={gst}
            onChange={(e) => setGst(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <input
          type="number"
          placeholder="Cash Given"
          value={cash}
          onChange={(e) => setCash(e.target.value)}
          className="border px-2 py-1 rounded mb-4 w-full"
        />

        <div className="font-bold text-lg mb-2">Final Total: Rs. {finalTotal}</div>

        <button
          onClick={handleSend}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          ✅ Save & Send
        </button>
      </div>

      {/* ✅ receipt preview */}
      <div
        id="receipt-preview"
        className="bg-white p-6 mt-6 rounded-xl max-w-2xl mx-auto shadow"
      >
        <div className="flex items-center mb-4">
          {businessInfo.businessLogo && (
            <img
              src={businessInfo.businessLogo}
              alt="Logo"
              className="w-16 h-16 object-contain rounded mr-4"
            />
          )}
          <div>
            <h2 className="text-xl font-bold">{businessInfo.businessName}</h2>
            <p>{businessInfo.businessContact}</p>
            <p>{businessInfo.businessAddress}</p>
          </div>
        </div>

        <h3 className="font-bold">Customer: {customerName}</h3>
        <p>Number: {customerNumber}</p>
        <p>Date: {date}</p>

        <table className="w-full border mt-4">
          <thead>
            <tr className="bg-gray-200">
              <th className="border px-2 py-1">Qty</th>
              <th className="border px-2 py-1">Product</th>
              <th className="border px-2 py-1">Price</th>
              <th className="border px-2 py-1">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, idx) => (
              <tr key={idx}>
                <td className="border px-2 py-1">{i.qty}</td>
                <td className="border px-2 py-1">{i.name}</td>
                <td className="border px-2 py-1">{i.price}</td>
                <td className="border px-2 py-1">{i.total}</td>
              </tr>
            ))}
            {exchangeItems.map((i, idx) => (
              <tr key={idx} className="bg-green-100">
                <td className="border px-2 py-1">{i.qty}</td>
                <td className="border px-2 py-1">{i.name} (Exchange)</td>
                <td className="border px-2 py-1">{i.price}</td>
                <td className="border px-2 py-1">-{i.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {deliveryCharges && <p className="mt-2">Delivery Charges: Rs. {deliveryCharges}</p>}
        {gst && <p>GST / TAX: Rs. {gst}</p>}
        <h2 className="font-bold text-lg mt-2">Final Total: Rs. {finalTotal}</h2>
      </div>
    </div>
  );
}
