import { ArrowDown } from 'lucide-react';
import React from 'react'
import { useEffect } from 'react';
import { useRef } from 'react';
import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import axios from 'axios'
import { useParams } from 'react-router-dom';

function AdminWallet() {

    const [amount, setAmount] = useState("");
    const [cryptos, setCryptos] = useState([]);
    const [selectedCrypto, setSelectedCrypto] = useState(null);
    const [page, setPage] = useState(1);
    const [open, setOpen] = useState(false);

    const [deposits, setDeposits] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const {userId} = useParams();

    console.log("UserId from adminWallet",userId);

    const dropdownRef = useRef();

    useEffect(() =>{
        const fetchDeposits = async() =>{
            const res = await axios.get(`http://localhost:5000/api/deposits/my/${userId}`);
            console.log("fetchDepositsss",res.data);

            setDeposits(res.data);

        } 
        fetchDeposits();
    },[]);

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

    const totalValue =
        selectedCrypto && amount
          ? (amount * selectedCrypto.current_price).toFixed(2)
          : 0;

  const filteredCryptos = cryptos.filter((coin) =>
    coin.name.toLowerCase().includes(search.toLowerCase())
  );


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



  const handleAddWallet = async() => {
     if(!selectedCrypto || !amount) return;

     alert("handleAddWallet")

     try {
        const res = await axios.post(`http://localhost:5000/api/admin/deposits/${userId}`,{
          cryptoId: selectedCrypto.id,
          cryptoName:selectedCrypto.name,
          symbol:selectedCrypto.symbol,
          image:selectedCrypto.image,
          amount:Number(amount),
          price:selectedCrypto.current_price
        });
        console.log("afer handleAddWallet",res.data);

        setDeposits((prev) => [res.data.deposit, ...prev]);
        setAmount("");
        setSelectedCrypto(null);

        alert("afterhandleAdd Wallet")
     } catch (error) {
      console.error(error);
     }
  }
  return (
//    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 px-4 py-12">
     <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <AdminHeader />

        <main className="p-6 space-y-6">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-6xl mx-auto">

    {/* Header */}
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-gray-900">Add Crypto Wallet</h2>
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
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-white hover:border-purple-500 transition cursor-pointer shadow-sm"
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
            <div ref={dropdownRef} onScroll={handleScroll} className="absolute z-20 w-full max-h-64 overflow-y-auto mt-1 bg-white rounded-xl shadow-lg border">
              
              {/* Search */}
              <input
                type="text"
                placeholder="Search Crypto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 border-b focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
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
          className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-purple-500 focus:outline-none shadow-sm transition"
        />
      </div>

      {/* Add Wallet Button */}
      <button
        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-xl font-semibold shadow-md hover:opacity-90 transition disabled:opacity-50"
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
      <div className="mt-10 bg-white rounded-2xl shadow-xl p-6 w-full max-w-6xl mx-auto">
        <h3 className="text-lg font-semibold mb-4">Wallet Deposits</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                <th className="p-3 text-left">Crypto</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Price ($)</th>
                <th className="p-3 text-left">Total ($)</th>
                <th className="p-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deposits.map((data, idx) => (
                <tr key={idx} className="hover:bg-purple-50 transition">
                  <td className="p-3 flex items-center gap-2">
                    <img src={data.image} alt={data.crypto} className="w-5 h-5" />
                    <span className="font-medium">{data.crypto}</span>
                    <span className="text-xs text-gray-500">{data.symbol}</span>
                  </td>
                  <td className="p-3">{data.amount}</td>
                  <td className="p-3">${data.price}</td>
                  <td className="p-3 font-semibold text-purple-600">${data.totalValue}</td>
                  <td className="p-3 text-xs text-gray-500">{data.updatedAt}</td>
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
        </main>
        </div>
</div>
  )
}

export default AdminWallet
