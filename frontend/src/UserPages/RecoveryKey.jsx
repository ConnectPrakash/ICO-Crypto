import React, { useState } from "react";
import { Shield, Copy, Download, RefreshCw, AlertTriangle } from "lucide-react";

export default function RecoveryKeys() {
  const [generated, setGenerated] = useState(false);
  const [keys, setKeys] = useState([]);

  const generateKeys = () => {
    const newKeys = Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );
    console.log("generateKeys",newKeys);
    setKeys(newKeys);
    setGenerated(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(keys.join("\n"));
    alert("Recovery keys copied!");
  };

  const downloadKeys = () => {
    const blob = new Blob([keys.join("\n")], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "recovery-keys.txt";
    link.click();
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 max-w-3xl mx-auto my-4 w-full">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Shield className="text-indigo-600" size={24} />
        <h2 className="text-xl font-semibold">Recovery Keys</h2>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-6">
        Recovery keys allow you to regain access to your account if you lose
        your 2FA device. Each key can be used only once.
      </p>

      {!generated ? (
        <button
          onClick={generateKeys}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition-all"
        >
          Generate Recovery Keys
        </button>
      ) : (
        <>
          {/* Warning Box */}
          <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl mb-6">
            <AlertTriangle size={20} className="mt-1" />
            <div className="text-sm">
              <p className="font-semibold">
                Save these recovery keys in a secure place.
              </p>
              <p>
                They will not be shown again after you leave this page.
              </p>
            </div>
          </div>

          {/* Keys Grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {keys.map((key, index) => (
              <div
                key={index}
                className="bg-gray-100 px-4 py-2 rounded-lg font-mono text-sm text-center"
              >
                {key}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              <Copy size={16} />
              Copy All
            </button>

            <button
              onClick={downloadKeys}
              className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
            >
              <Download size={16} />
              Download
            </button>

            <button
              onClick={generateKeys}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              <RefreshCw size={16} />
              Regenerate
            </button>
          </div>
        </>
      )}
    </div>
  );
}
