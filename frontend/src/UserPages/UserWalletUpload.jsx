import axios from 'axios';
import { ArrowBigDown, ArrowDown } from 'lucide-react';
import React from 'react'
import { useRef } from 'react';
import { useEffect } from 'react';
import { useState } from 'react'

function UserWalletUpload() {
  const [amount, setAmount] = useState("");
  const [cryptos, setCryptos] = useState([]);
  const [selectedCrypto, setSelectedCrypto] = useState(null);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const [deposits, setDeposits] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef();

  const user = JSON.parse(localStorage.getItem('user'));
  const token = user?.token;

  // const tableData = [
  // { crypto: "btc", amount: "20,000", price: "86,000", total: "150000", date: "12/09/2024" },
  // { crypto: "eth", amount: "10,000", price: "36,000", total: "250000", date: "12/09/2024" },
  // { crypto: "solana", amount: "30,000", price: "36,000", total: "10000", date: "12/09/2024" }

  // ]

  useEffect(() => {
    const fetchDeposits = async () => {
      const res = await axios.get("http://localhost:5000/api/deposits/my", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setDeposits(res.data);
      console.log("fetchDeposti my", res.data)
    }

    fetchDeposits();
  }, []);

  const fetchCryptos = async (pageNo) => {
    try {
      setLoading(true);
      const res = await axios.get(
        "https://api.coingecko.com/api/v3/coins/markets",
        {
          params: {
            vs_currency: "usd",
            order: "market_cap_desc",
            per_page: 20,
            page: pageNo,
          },
        }
      );
      setCryptos((prev) => [...prev, ...res.data]);
      console.log("userfetchCryptos", res.data);

    } catch (error) {
      console.error("Crypto fetch error", error);
    }
    finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCryptos(page);
  }, [page]);

  const handleScroll = () => {
    const el = dropdownRef.current;
    // console.log("scrollTop",el.scrollTop)
    //       console.log("clientHeight",el.clientHeight);
    //       console.log("scrollHeight",el.scrollHeight);


    if (!el) return;

    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 5 && !loading) {
      setPage((prev) => prev + 1);
    }
  }

  const totalValue =
    selectedCrypto && amount
      ? (amount * selectedCrypto.current_price).toFixed(2)
      : 0;

  const filteredCryptos = cryptos.filter((coin) =>
    coin.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddWallet = async () => {
    if (!selectedCrypto || !amount) return;

    alert("handleAddWallet")

    try {
      const res = await axios.post("http://localhost:5000/api/deposits", {
        cryptoId: selectedCrypto.id,
        cryptoName: selectedCrypto.name,
        symbol: selectedCrypto.symbol,
        image: selectedCrypto.image,
        amount: Number(amount),
        price: selectedCrypto.current_price
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      setDeposits((prev) => [res.data, ...prev]);
      setAmount("");
      setSelectedCrypto(null);

      alert("afterhandleAdd Wallet")
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 px-4 py-4">
      <div className="bg-white rounded-sm shadow-2xl p-8 w-full max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Add Crypto Wallet</h2>
          <p className="text-sm text-gray-500 mt-1">
            Select a crypto and enter the amount
          </p>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">

          {/* Crypto Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cryptocurrency
            </label>
            <div className="relative">
              <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-sm border-2 border-gray-300 bg-white hover:border-indigo-500 transition cursor-pointer shadow-sm"
              >
                {selectedCrypto ? (
                  <div className="flex items-center gap-3">
                    <img src={selectedCrypto.image} alt={selectedCrypto.name} className="w-6 h-6" />
                    <span className="font-medium text-gray-900">{selectedCrypto.name}</span>
                    <span className="text-xs text-gray-500 uppercase">{selectedCrypto.symbol}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">-- Select Crypto --</span>
                )}
                <span className="text-gray-400"><ArrowDown /></span>
              </button>

              {/* Dropdown */}
              {open && (
                <div ref={dropdownRef} onScroll={handleScroll} className="absolute z-20 w-full max-h-64 overflow-y-auto mt-1 bg-white roundedsm shadow-lg border-2 border-gray-300">

                  {/* Search */}
                  <input
                    type="text"
                    placeholder="Search Crypto..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 border-b-2 border-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                  />

                  {/* Crypto Options */}
                  {filteredCryptos.map((coin) => (
                    <div
                      key={coin.id}
                      onClick={() => {
                        setSelectedCrypto(coin);
                        setOpen(false);
                        setSearch("");
                      }}
                      className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-purple-50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <img src={coin.image} alt={coin.name} className="w-6 h-6" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{coin.name}</p>
                          <p className="text-xs text-gray-500 uppercase">{coin.symbol}</p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-600">${coin.current_price}</span>
                    </div>
                  ))}

                  {loading && (
                    <p className="text-center text-xs py-2 text-gray-500">Load More...</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-sm border-2 border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none shadow-sm transition outline-none"
            />
          </div>

          {/* Add Wallet Button */}
          <button
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-sm font-semibold shadow-md hover:opacity-90 transition disabled:opacity-50"
            onClick={handleAddWallet}
            disabled={!selectedCrypto || !amount}
          >
            Add Wallet
          </button>
        </div>

        {/* Selected Crypto Info */}
        {selectedCrypto && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 text-sm shadow-sm">
              <p className="text-gray-500">Current Price</p>
              <p className="text-lg font-semibold text-gray-900">${selectedCrypto.current_price}</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-sm shadow-sm">
              <p className="text-gray-500">Total Value</p>
              <p className="text-lg font-semibold text-purple-600">${totalValue}</p>
            </div>
          </div>
        )}

        {loading && (
          <p className="text-center text-sm text-gray-500 mt-3">Loading Crypto...</p>
        )}

        {/* Wallet Deposits Table */}
        {deposits.length > 0 ? (
          <div className="mt-10 bg-white rounded-sm shadow-xl p-6 w-full max-w-6xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Wallet Deposits</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                    <th className="px-3 py-4 text-left">Crypto</th>
                    <th className="px-3 py-4 text-left">Amount</th>
                    <th className="px-3 py-4 text-left">Price ($)</th>
                    <th className="px-3 py-4 text-left">Total ($)</th>
                    <th className="px-3 py-4 text-left">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {deposits.map((data, idx) => (
                    <tr key={idx} className="hover:bg-purple-50 transition border-b border-gray-300">
                      <td className="p-4 flex items-center gap-2">
                        <img src={data.image} alt={data.crypto} className="w-5 h-5" />
                        <span className="font-medium">{data.crypto}</span>
                        <span className="text-xs text-gray-500">{data.symbol}</span>
                      </td>
                      <td className="p-4">{data.amount}</td>
                      <td className="p-4">${data.price}</td>
                      <td className="p-4 font-semibold text-purple-600">${data.totalValue}</td>
                      <td className="p-4 text-xs text-gray-500">{data.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-12 max-w-6xl w-full mx-auto text-center">
            <img
              src="/assets/noData.png"
              alt="No data"
              className="w-64 mx-auto mb-4"
            />
            <p className="text-gray-500 text-sm">No wallet deposits found.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserWalletUpload
